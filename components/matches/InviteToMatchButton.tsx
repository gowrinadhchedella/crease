"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { sendInvitation } from "@/lib/actions/invitations";
import type { MatchWithTeams } from "@/lib/data";

export function InviteToMatchButton({
  inviteeId,
  myMatches,
}: {
  inviteeId: string;
  myMatches: MatchWithTeams[];
}) {
  const [open, setOpen] = useState(false);
  const [matchId, setMatchId] = useState(myMatches[0]?.id ?? "");
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  if (myMatches.length === 0) return null;

  const selectedMatch = myMatches.find((m) => m.id === matchId);

  function handleInvite() {
    if (!matchId) return;
    startTransition(async () => {
      try {
        await sendInvitation(matchId, inviteeId);
        toast.push("Invitation sent", "success");
        setOpen(false);
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Invite to Match
      </Button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface-raised p-6">
            <h3 className="text-lg font-bold">Invite to a match</h3>
            <p className="mt-1 text-sm text-muted">Choose which of your matches to invite this player to.</p>

            <div className="mt-4">
              <Select value={matchId} onChange={(e) => setMatchId(e.target.value)}>
                {myMatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — {new Date(`${m.match_date}T00:00:00`).toLocaleDateString()}
                  </option>
                ))}
              </Select>
              {selectedMatch && (
                <p className="mt-2 text-xs text-muted">
                  {selectedMatch.match_teams.reduce((sum, t) => sum + (t.slots_total - t.slots_filled), 0)} open
                  slots across both teams.
                </p>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleInvite} disabled={isPending}>
                {isPending ? "Sending…" : "Send Invitation"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
