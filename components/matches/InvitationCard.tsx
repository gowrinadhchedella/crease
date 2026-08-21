"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { respondToInvitation } from "@/lib/actions/invitations";
import { formatMatchDate, formatMatchTime } from "@/lib/format";

export type InvitationItem = {
  id: string;
  matchId: string;
  matchTitle: string;
  matchDate: string;
  startTime: string;
  inviterName: string;
};

export function InvitationCard({ item }: { item: InvitationItem }) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  function respond(accept: boolean) {
    startTransition(async () => {
      try {
        const result = await respondToInvitation(item.id, accept);
        toast.push(
          result === "moved_to_waitlist"
            ? "Team filled — you've been added to the waitlist"
            : accept
              ? "Invitation accepted!"
              : "Invitation declined",
          "success"
        );
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <SmoothLink href={`/matches/${item.matchId}`} className="font-semibold hover:text-lime-dim">
          {item.matchTitle}
        </SmoothLink>
        <p className="text-xs text-muted">
          {item.inviterName} invited you · {formatMatchDate(item.matchDate)} · {formatMatchTime(item.startTime)}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="secondary" onClick={() => respond(false)} disabled={isPending}>
          Decline
        </Button>
        <Button size="sm" onClick={() => respond(true)} disabled={isPending}>
          Accept
        </Button>
      </div>
    </div>
  );
}
