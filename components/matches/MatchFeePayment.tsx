"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { markJoinFeePaid } from "@/lib/actions/join-requests";

function buildUpiLink(upiId: string, amount: number, note: string) {
  const params = new URLSearchParams({
    pa: upiId,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function MatchFeePayment({
  matchId,
  requestId,
  upiId,
  entryFee,
  feeStatus,
}: {
  matchId: string;
  requestId: string;
  upiId: string;
  entryFee: number;
  feeStatus: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [txnId, setTxnId] = useState("");

  if (feeStatus !== "unpaid" || entryFee <= 0 || !upiId) return null;

  const cleanedTxn = txnId.trim().replace(/\s+/g, "");
  const canSubmit = cleanedTxn.length >= 6 && !isPending;

  const upiLink = buildUpiLink(upiId, entryFee, "Crease match fee");
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiLink)}`;

  function handleMarkPaid() {
    if (!canSubmit) return;
    startTransition(async () => {
      try {
        await markJoinFeePaid(matchId, requestId, cleanedTxn);
        toast.push("Payment submitted — the organizer can now accept your request", "success");
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-lime/30 bg-lime/5 p-5">
      <h3 className="font-bold text-lime-dim">Pay entry fee</h3>
      <p className="mt-1 text-sm text-muted">
        Scan the organizer&apos;s UPI QR, complete payment, then enter the UPI transaction ID. Your join
        request is sent to the organizer only after this step.
      </p>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrSrc}
          alt="UPI payment QR"
          width={220}
          height={220}
          className="rounded-xl border border-border bg-white p-2"
        />
        <div className="w-full space-y-3 text-sm">
          <div>
            <p className="text-xs text-muted">Amount</p>
            <p className="text-lg font-bold">₹{entryFee}</p>
          </div>
          <div>
            <p className="text-xs text-muted">UPI ID</p>
            <p className="font-mono font-medium break-all">{upiId}</p>
          </div>
          <a
            href={upiLink}
            className="inline-flex text-sm font-semibold text-lime-dim underline-offset-2 hover:underline"
          >
            Open UPI app
          </a>

          <div>
            <Label htmlFor="feeTxnId">UPI transaction ID</Label>
            <Input
              id="feeTxnId"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder="e.g. 123456789012"
              autoComplete="off"
              inputMode="text"
            />
            <p className="mt-1.5 text-xs text-muted">
              Find this in your UPI app after payment (UTR / reference number).
            </p>
          </div>

          <div>
            <Button onClick={handleMarkPaid} disabled={!canSubmit}>
              {isPending ? "Submitting…" : "I’ve paid"}
            </Button>
            {!canSubmit && cleanedTxn.length < 6 && (
              <p className="mt-1.5 text-xs text-amber-200/90">Enter your transaction ID to enable this button.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
