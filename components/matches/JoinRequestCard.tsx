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
};

export function JoinRequestCard({ matchId, item }: { matchId: string; item: JoinRequestItem }) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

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
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold">{item.fullName}</span>
            {item.isPro && <ProBadge size="xs" />}
          </div>
          <p className="truncate text-xs text-muted">
            Wants {item.teamLabel === "team_a" ? "Team A" : "Team B"}
            {item.role && ` · ${labelFor(PLAYER_ROLES, item.role)}`}
            {item.skillLevel && ` · ${labelFor(SKILL_LEVELS, item.skillLevel)}`}
            {typeof item.distanceKm === "number" && ` · ${formatDistance(item.distanceKm)}`}
          </p>
        </div>
      </SmoothLink>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="secondary" onClick={reject} disabled={isPending}>
          Reject
        </Button>
        <Button size="sm" onClick={accept} disabled={isPending}>
          Accept
        </Button>
      </div>
    </div>
  );
}
