"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TeamSlotGrid, type TeamParticipant } from "@/components/matches/TeamSlotGrid";
import { JoinRequestCard, type JoinRequestItem } from "@/components/matches/JoinRequestCard";
import { MatchFeePayment } from "@/components/matches/MatchFeePayment";
import { WaitlistPanel, type WaitlistItem } from "@/components/matches/WaitlistPanel";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  cancelJoinRequest,
  cancelMatch,
  removeParticipant,
} from "@/lib/actions/join-requests";
import { requestToJoin } from "@/lib/actions/matches";

const REMOVAL_REASONS = [
  "Player cancelled participation",
  "Team composition changed",
  "Incorrect player information",
  "Player inactive",
  "Other",
];

export function MatchDetailsClient({
  matchId,
  matchStatus,
  isOrganizer,
  entryFee,
  upiId,
  teamA,
  teamB,
  pendingRequests,
  waitlist,
  viewerParticipant,
  viewerPendingRequest,
}: {
  matchId: string;
  matchStatus: string;
  isOrganizer: boolean;
  entryFee: number;
  upiId: string | null;
  teamA: { id: string; label: string; slotsTotal: number; slotsFilled: number; participants: TeamParticipant[] };
  teamB: { id: string; label: string; slotsTotal: number; slotsFilled: number; participants: TeamParticipant[] };
  pendingRequests: JoinRequestItem[];
  waitlist: WaitlistItem[];
  viewerParticipant: { participantId: string; teamLabel: string } | null;
  viewerPendingRequest: { id: string; teamLabel: string; feeStatus: string } | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string } | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [joinTargetTeamId, setJoinTargetTeamId] = useState<string | null>(null);

  const isUpcoming = matchStatus === "upcoming";
  const canJoin = isUpcoming && !isOrganizer && !viewerParticipant && !viewerPendingRequest;

  const joinDescription =
    entryFee > 0
      ? `Pay ₹${entryFee} via the organizer’s UPI after confirming. Enter your UPI transaction ID to send the request — Accept unlocks only after payment.`
      : "Send a join request to the organizer? They’ll review and accept to lock your slot.";

  function handleJoinConfirm() {
    if (!joinTargetTeamId) return;
    const teamId = joinTargetTeamId;
    startTransition(async () => {
      try {
        await requestToJoin(matchId, teamId);
        toast.push(
          entryFee > 0
            ? "Confirm sent — pay via UPI and enter transaction ID next"
            : "Join request sent to the organizer",
          "success"
        );
        setJoinTargetTeamId(null);
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleCancelRequest() {
    if (!viewerPendingRequest) return;
    startTransition(async () => {
      try {
        await cancelJoinRequest(matchId, viewerPendingRequest.id);
        toast.push("Request cancelled", "success");
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleLeave() {
    if (!viewerParticipant) return;
    startTransition(async () => {
      try {
        await removeParticipant(matchId, viewerParticipant.participantId);
        toast.push("You left the match", "success");
        setLeaveOpen(false);
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleRemoveConfirm(reason?: string) {
    if (!removeTarget) return;
    startTransition(async () => {
      try {
        await removeParticipant(matchId, removeTarget.id, reason);
        toast.push(`${removeTarget.name} was removed`, "success");
        setRemoveTarget(null);
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleCancelMatch(reason?: string) {
    startTransition(async () => {
      try {
        await cancelMatch(matchId, reason);
        toast.push("Match cancelled", "success");
        setCancelOpen(false);
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <div className="space-y-6">
      {canJoin && (
        <div className="flex flex-col gap-3 rounded-2xl border border-lime/30 bg-lime/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-lime-dim">Want to play?</p>
            <p className="text-sm text-muted">
              Choose a team to send a join request to the organizer
              {entryFee > 0 ? ` · entry fee ₹${entryFee}` : ""}.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setJoinTargetTeamId(teamA.id)}
              disabled={isPending || teamA.slotsFilled >= teamA.slotsTotal}
            >
              Join Team A
            </Button>
            <Button
              onClick={() => setJoinTargetTeamId(teamB.id)}
              variant="secondary"
              disabled={isPending || teamB.slotsFilled >= teamB.slotsTotal}
            >
              Join Team B
            </Button>
          </div>
        </div>
      )}

      {viewerPendingRequest && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              Your request to join{" "}
              <strong>{viewerPendingRequest.teamLabel === "team_a" ? "Team A" : "Team B"}</strong> is
              pending the organizer&apos;s review
              {viewerPendingRequest.feeStatus === "claimed_paid" ? " · fee marked as paid" : ""}.
            </p>
            <Button variant="secondary" size="sm" onClick={handleCancelRequest} disabled={isPending}>
              Cancel Request
            </Button>
          </div>

          {upiId && (
            <MatchFeePayment
              matchId={matchId}
              requestId={viewerPendingRequest.id}
              upiId={upiId}
              entryFee={entryFee}
              feeStatus={viewerPendingRequest.feeStatus}
            />
          )}
        </div>
      )}

      {viewerParticipant && !isOrganizer && isUpcoming && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            You&apos;re on <strong>{viewerParticipant.teamLabel === "team_a" ? "Team A" : "Team B"}</strong> for this
            match.
          </p>
          <Button variant="danger" size="sm" onClick={() => setLeaveOpen(true)}>
            Leave Match
          </Button>
        </div>
      )}

      {isOrganizer && pendingRequests.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h3 className="font-bold">Join Requests ({pendingRequests.length})</h3>
          <p className="mt-1 text-xs text-muted">
            Crease Pro players are shown first, but you always have final say.
            {entryFee > 0 ? " Accept unlocks only after a player pays and submits a UPI transaction ID." : ""}
          </p>
          <div className="mt-3 space-y-2">
            {pendingRequests.map((req) => (
              <JoinRequestCard key={req.id} matchId={matchId} item={req} />
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TeamSlotGrid
          label="Team A"
          slotsTotal={teamA.slotsTotal}
          slotsFilled={teamA.slotsFilled}
          participants={teamA.participants}
          onRemoveParticipant={isOrganizer ? (id, name) => setRemoveTarget({ id, name }) : undefined}
        />
        <TeamSlotGrid
          label="Team B"
          slotsTotal={teamB.slotsTotal}
          slotsFilled={teamB.slotsFilled}
          participants={teamB.participants}
          onRemoveParticipant={isOrganizer ? (id, name) => setRemoveTarget({ id, name }) : undefined}
        />
      </div>

      <WaitlistPanel entries={waitlist} />

      {isOrganizer && isUpcoming && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-5">
          <h3 className="font-bold text-red-400">Danger Zone</h3>
          <p className="mt-1 text-sm text-muted">Cancelling notifies every confirmed player.</p>
          <Button variant="danger" size="sm" className="mt-3" onClick={() => setCancelOpen(true)}>
            Cancel Match
          </Button>
        </div>
      )}

      <ConfirmationModal
        open={!!joinTargetTeamId}
        title="Send join request?"
        description={joinDescription}
        confirmLabel="Send Request"
        loading={isPending}
        onConfirm={handleJoinConfirm}
        onCancel={() => setJoinTargetTeamId(null)}
      />

      <ConfirmationModal
        open={!!removeTarget}
        title={`Remove ${removeTarget?.name ?? "player"}?`}
        description="They'll be notified, and their slot will open up for the waiting list."
        confirmLabel="Remove Player"
        danger
        reasons={REMOVAL_REASONS}
        loading={isPending}
        onConfirm={handleRemoveConfirm}
        onCancel={() => setRemoveTarget(null)}
      />

      <ConfirmationModal
        open={cancelOpen}
        title="Cancel this match?"
        description="This cannot be undone. Every confirmed player will be notified."
        confirmLabel="Cancel Match"
        danger
        reasons={["Not enough players", "Ground unavailable", "Weather", "Other"]}
        loading={isPending}
        onConfirm={handleCancelMatch}
        onCancel={() => setCancelOpen(false)}
      />

      <ConfirmationModal
        open={leaveOpen}
        title="Leave this match?"
        description="Your slot will open up for the next player."
        confirmLabel="Leave Match"
        danger
        loading={isPending}
        onConfirm={handleLeave}
        onCancel={() => setLeaveOpen(false)}
      />
    </div>
  );
}
