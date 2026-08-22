"use client";

import { useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ProBadge } from "@/components/shared/ProBadge";
import { useToast } from "@/components/ui/Toast";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { acceptJoinRequest, rejectJoinRequest } from "@/lib/actions/join-requests";
import { labelFor, PLAYER_ROLES, SKILL_LEVELS } from "@/lib/constants";
import { formatDistance } from "@/lib/geo";
import { cn } from "@/lib/utils";

export type JoinRequestItem = {
  id: string;
  teamLabel: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  isPro: boolean;
  role: string | null;
  skillLevel: string | null;
  distanceKm?: number | null;
  feeStatus: string;
  entryFee: number;
  feeTxnId?: string | null;
};

function feeBadge(feeStatus: string, entryFee: number) {
  if (entryFee <= 0 || feeStatus === "not_required") {
    return { label: "Free", className: "border-border bg-surface-raised text-muted" };
  }
  if (feeStatus === "claimed_paid" || feeStatus === "confirmed") {
    return { label: "Paid claimed", className: "border-lime/40 bg-lime/10 text-lime-dim" };
  }
  return { label: "Awaiting payment", className: "border-amber-500/40 bg-amber-500/10 text-amber-200" };
}

export function JoinRequestCard({ matchId, item }: { matchId: string; item: JoinRequestItem }) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();
  const badge = feeBadge(item.feeStatus, item.entryFee);
  const paymentReady =
    item.entryFee <= 0 ||
    ((item.feeStatus === "claimed_paid" || item.feeStatus === "confirmed") && !!item.feeTxnId);
  const acceptBlocked = !paymentReady;

  function accept() {
    startTransition(async () => {
      try {
        const result = await acceptJoinRequest(matchId, item.id);
        toast.push(
          result === "moved_to_waitlist" ? "Team filled — player moved to waitlist" : "Player accepted",
          "success"
        );
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function reject() {
    startTransition(async () => {
      try {
        await rejectJoinRequest(matchId, item.id);
        toast.push("Request declined", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
      <SmoothLink href={`/players/${item.userId}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={item.avatarUrl} name={item.fullName} size="md" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate font-semibold">{item.fullName}</span>
            {item.isPro && <ProBadge size="xs" />}
            <span className={cn("rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase", badge.className)}>
              {badge.label}
            </span>
          </div>
          <p className="truncate text-xs text-muted">
            Wants {item.teamLabel === "team_a" ? "Team A" : "Team B"}
            {item.role && ` · ${labelFor(PLAYER_ROLES, item.role)}`}
            {item.skillLevel && ` · ${labelFor(SKILL_LEVELS, item.skillLevel)}`}
            {typeof item.distanceKm === "number" && ` · ${formatDistance(item.distanceKm)}`}
          </p>
          {item.feeTxnId && (
            <p className="mt-1 truncate text-xs text-lime-dim">
              Txn: <span className="font-mono">{item.feeTxnId}</span>
            </p>
          )}
          {acceptBlocked && item.entryFee > 0 && (
            <p className="mt-1 text-xs text-amber-200/90">
              Accept unlocks after they pay and submit a UPI transaction ID.
            </p>
          )}
        </div>
      </SmoothLink>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="secondary" onClick={reject} disabled={isPending}>
          Reject
        </Button>
        <Button size="sm" onClick={accept} disabled={isPending || acceptBlocked}>
          Accept
        </Button>
      </div>
    </div>
  );
}
