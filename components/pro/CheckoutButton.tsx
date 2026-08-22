"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import { CREASE_PRO_PRICE_INR } from "@/lib/constants";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: RazorpayFailure) => void) => void;
    };
  }
}

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailure = {
  error?: { description?: string };
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutButton({ userName, userEmail }: { userName: string; userEmail: string }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function handleCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/razorpay/create-order", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        toast.push(data.error ?? "Could not start checkout", "error");
        return;
      }

      if (!data.keyId) {
        toast.push("Razorpay key is missing on the server. Ask admin to configure it.", "error");
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.push("Could not load Razorpay checkout", "error");
        return;
      }

      const razorpay = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "Crease",
        description: `Crease Pro — ₹${CREASE_PRO_PRICE_INR}/month`,
        prefill: { name: userName, email: userEmail },
        theme: { color: "#e8c56b" },
        handler: async (response: RazorpaySuccess) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              toast.push(verifyData.error ?? "Payment received but activation failed", "error");
              return;
            }
            toast.push("Payment successful — Crease Pro is active!", "success");
            router.refresh();
            router.push("/dashboard");
          } catch {
            toast.push("Payment received. Refresh in a moment if Pro isn’t active yet.", "info");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      razorpay.on("payment.failed", (response) => {
        toast.push(response.error?.description ?? "Payment failed", "error");
        setLoading(false);
      });

      razorpay.open();
    } catch {
      toast.push("Something went wrong starting checkout", "error");
      setLoading(false);
    }
  }

  return (
    <Button size="lg" className="w-full" onClick={handleCheckout} disabled={loading}>
      {loading ? "Starting checkout…" : `Upgrade to Crease Pro — ₹${CREASE_PRO_PRICE_INR}/mo`}
    </Button>
  );
}
