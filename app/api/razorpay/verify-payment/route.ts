import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

type Body = {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
};

async function activateProForPayment(orderId: string, paymentId: string, signature: string) {
  const service = createServiceRoleClient();

  const { data: paymentRow } = await service
    .from("payments")
    .select("id, user_id, status")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();

  if (!paymentRow) {
    throw new Error("Unknown payment order");
  }

  if (paymentRow.status !== "captured") {
    await service
      .from("payments")
      .update({
        status: "captured",
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      })
      .eq("id", paymentRow.id);
  }

  const { data: existingSub } = await service
    .from("subscriptions")
    .select("id, current_period_end")
    .eq("user_id", paymentRow.user_id)
    .eq("status", "active")
    .gt("current_period_end", new Date().toISOString())
    .maybeSingle();

  const baseDate = existingSub ? new Date(existingSub.current_period_end) : new Date();
  const newPeriodEnd = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  if (existingSub) {
    await service
      .from("subscriptions")
      .update({ current_period_end: newPeriodEnd.toISOString() })
      .eq("id", existingSub.id);
  } else {
    const { data: newSub } = await service
      .from("subscriptions")
      .insert({
        user_id: paymentRow.user_id,
        status: "active",
        current_period_end: newPeriodEnd.toISOString(),
      })
      .select("id")
      .single();

    if (newSub) {
      await service.from("payments").update({ subscription_id: newSub.id }).eq("id", paymentRow.id);
    }
  }

  await service.from("notifications").insert({
    user_id: paymentRow.user_id,
    type: "subscription_activated",
    title: "Crease Pro activated!",
    body: "Unlimited matches, unlimited joins, and priority placement are now yours for 30 days.",
  });

  return paymentRow.user_id;
}

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Razorpay is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = (await request.json()) as Body;
  const orderId = body.razorpay_order_id;
  const paymentId = body.razorpay_payment_id;
  const signature = body.razorpay_signature;

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json({ error: "Missing payment fields" }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  if (!valid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
  }

  try {
    const userId = await activateProForPayment(orderId, paymentId, signature);
    if (userId !== user.id) {
      return NextResponse.json({ error: "Payment does not belong to this user" }, { status: 403 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not activate Pro" },
      { status: 500 }
    );
  }
}
