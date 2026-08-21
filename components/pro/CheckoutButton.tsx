"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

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
        description: "Crease Pro — Monthly Subscription",
        prefill: { name: userName, email: userEmail },
        theme: { color: "#c6ff4d" },
        handler: () => {
          toast.push("Payment successful — activating Crease Pro…", "success");
          router.refresh();
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      razorpay.open();
    } catch {
      toast.push("Something went wrong starting checkout", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="lg" className="w-full" onClick={handleCheckout} disabled={loading}>
      {loading ? "Starting checkout…" : "Upgrade to Crease Pro"}
    </Button>
  );
}
