import { NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { getRazorpayClient } from "@/lib/razorpay";
import { CREASE_PRO_PRICE_PAISE } from "@/lib/constants";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let razorpay;
  try {
    razorpay = getRazorpayClient();
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Razorpay is not configured" },
      { status: 503 }
    );
  }

  const receipt = `crease_pro_${user.id.slice(0, 8)}_${Date.now()}`;

  let order;
  try {
    order = await razorpay.orders.create({
      amount: CREASE_PRO_PRICE_PAISE,
      currency: "INR",
      receipt,
      notes: { user_id: user.id, plan: "crease_pro_monthly" },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not create Razorpay order" },
      { status: 502 }
    );
  }

  // payments has no client-facing insert policy — only trusted server code
  // (this route + the webhook) may write to it.
  const service = createServiceRoleClient();
  const { error: insertError } = await service.from("payments").insert({
    user_id: user.id,
    razorpay_order_id: order.id,
    amount: CREASE_PRO_PRICE_PAISE,
    currency: "INR",
    status: "created",
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    orderId: order.id,
    amount: CREASE_PRO_PRICE_PAISE,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  });
}
