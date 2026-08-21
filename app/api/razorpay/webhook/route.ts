import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceRoleClient } from "@/lib/supabase/server";

// Configure this URL + RAZORPAY_WEBHOOK_SECRET under Settings → Webhooks in
// the Razorpay dashboard, subscribed to the `payment.captured` event.
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const expectedSignature = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const valid =
    signature.length === expectedSignature.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody);
  const supabase = createServiceRoleClient();

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;

    const { data: paymentRow } = await supabase
      .from("payments")
      .select("id, user_id")
      .eq("razorpay_order_id", payment.order_id)
      .maybeSingle();

    if (!paymentRow) {
      return NextResponse.json({ error: "Unknown order" }, { status: 404 });
    }

    await supabase
      .from("payments")
      .update({
        status: "captured",
        razorpay_payment_id: payment.id,
        razorpay_signature: signature,
      })
      .eq("id", paymentRow.id);

    const { data: existingSub } = await supabase
      .from("subscriptions")
      .select("id, current_period_end, status")
      .eq("user_id", paymentRow.user_id)
      .eq("status", "active")
      .gt("current_period_end", new Date().toISOString())
      .maybeSingle();

    const baseDate = existingSub ? new Date(existingSub.current_period_end) : new Date();
    const newPeriodEnd = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (existingSub) {
      await supabase
        .from("subscriptions")
        .update({ current_period_end: newPeriodEnd.toISOString() })
        .eq("id", existingSub.id);
    } else {
      const { data: newSub } = await supabase
        .from("subscriptions")
        .insert({
          user_id: paymentRow.user_id,
          status: "active",
          current_period_end: newPeriodEnd.toISOString(),
        })
        .select("id")
        .single();

      if (newSub) {
        await supabase.from("payments").update({ subscription_id: newSub.id }).eq("id", paymentRow.id);
      }
    }

    await supabase.from("notifications").insert({
      user_id: paymentRow.user_id,
      type: "subscription_activated",
      title: "Crease Pro activated!",
      body: "You now have priority placement, advanced filters, and more.",
    });
  }

  return NextResponse.json({ received: true });
}
