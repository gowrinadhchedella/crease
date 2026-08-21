"use client";

import { useState, useTransition } from "react";
import { toggleAvailability } from "@/lib/actions/profile";
import { cn } from "@/lib/utils";

export function AvailabilityToggle({ initialStatus }: { initialStatus: "available" | "unavailable" }) {
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next = status === "available" ? "unavailable" : "available";
    setStatus(next);
    startTransition(() => {
      toggleAvailability(next);
    });
  }

  const available = status === "available";

  return (
    <button
      onClick={toggle}
      disabled={isPending}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-60",
        available ? "border-lime/40 bg-lime/10 text-lime-dim" : "border-red-500/30 bg-red-500/10 text-red-600"
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", available ? "bg-lime animate-pulse-lime" : "bg-red-400")} />
      {available ? "Available to Play" : "Currently Unavailable"}
      <span className="text-xs opacity-60">(tap to change)</span>
    </button>
  );
}
