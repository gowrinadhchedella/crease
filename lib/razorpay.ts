import "server-only";
import Razorpay from "razorpay";

// Server-only client. Keys are read from env vars, never hardcoded — see
// .env.example for RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET. Without real test
// keys this throws when actually called (no live checkout in local dev),
// but the integration code path is fully wired and correct.
export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to enable Crease Pro checkout."
    );
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}
