import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/data";
import { getMatchScorecard, getMatchScorePlayers } from "@/lib/data-social";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { MatchDetailsClient } from "@/components/matches/MatchDetailsClient";
import { MatchScorecard } from "@/components/matches/MatchScorecard";
import { NavigateToGroundButton } from "@/components/location/NavigateToGroundButton";
import { formatEntryFee, formatMatchDate, formatMatchTime } from "@/lib/format";
import { labelFor, MATCH_FORMATS, SKILL_LEVELS } from "@/lib/constants";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ matchId: string }>;
}): Promise<Metadata> {
  const { matchId } = await params;
  const supabase = await createClient();
  const { data: match } = await supabase.from("matches").select("title, ground_name").eq("id", matchId).maybeSingle();
  return {
    title: match ? match.title : "Match",
    description: match ? `${match.title} at ${match.ground_name} — join the match on Crease.` : undefined,
  };
}

export default async function MatchDetailsPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect(`/login?next=/matches/${matchId}`);

  const supabase = await createClient();

  await supabase.rpc("sync_match_status" as never, { p_match_id: matchId } as never);
  const { data: match } = await supabase.from("matches").select("*").eq("id", matchId).maybeSingle();
  if (!match) notFound();

  const isOrganizer = match.creator_id === currentUser.id;

  const [{ data: teams }, { data: participants }, { data: myRequest }] = await Promise.all([
    supabase.from("match_teams").select("*").eq("match_id", matchId),
    supabase
      .from("match_participants")
      .select("id, team_id, user_id, profiles(full_name, avatar_url)")
      .eq("match_id", matchId),
    supabase
      .from("join_requests")
      .select("id, team_id, status, fee_status")
      .eq("match_id", matchId)
      .eq("requester_id", currentUser.id)
      .eq("status", "pending")
      .maybeSingle(),
  ]);

  const teamARow = teams?.find((t) => t.label === "team_a");
  const teamBRow = teams?.find((t) => t.label === "team_b");
  if (!teamARow || !teamBRow) notFound();
  const teamA = teamARow as NonNullable<typeof teamARow>;
  const teamB = teamBRow as NonNullable<typeof teamBRow>;

  function participantsFor(teamId: string) {
    return (participants ?? [])
      .filter((p) => p.team_id === teamId)
      .map((p) => ({
        participantId: p.id,
        userId: p.user_id,
        fullName: (p.profiles as unknown as { full_name: string; avatar_url: string | null })?.full_name ?? "Player",
        avatarUrl: (p.profiles as unknown as { full_name: string; avatar_url: string | null })?.avatar_url ?? null,
      }));
  }

  const viewerParticipant = (participants ?? []).find((p) => p.user_id === currentUser.id);

  const [scorecard, scorePlayers] = await Promise.all([
    getMatchScorecard(matchId),
    getMatchScorePlayers(matchId),
  ]);

  let pendingRequests: Awaited<ReturnType<typeof loadPendingRequests>> = [];
  let waitlist: Awaited<ReturnType<typeof loadWaitlist>> = [];

  const entryFee = match.entry_fee;

  async function loadPendingRequests() {
    const { data } = await supabase
      .from("join_requests")
      .select(
        "id, team_id, is_pro, fee_status, fee_txn_id, profiles!join_requests_requester_id_fkey(id, full_name, avatar_url, cricket_details(role, skill_level))"
      )
      .eq("match_id", matchId)
      .eq("status", "pending")
      .order("is_pro", { ascending: false })
      .order("created_at", { ascending: true });

    return (data ?? []).map((r) => {
      const profile = r.profiles as unknown as {
        id: string;
        full_name: string;
        avatar_url: string | null;
        cricket_details: { role: string; skill_level: string } | null;
      };
      const teamLabel = r.team_id === teamA.id ? "team_a" : "team_b";
      return {
        id: r.id,
        teamLabel,
        userId: profile.id,
        fullName: profile.full_name,
        avatarUrl: profile.avatar_url,
        isPro: r.is_pro,
        role: profile.cricket_details?.role ?? null,
        skillLevel: profile.cricket_details?.skill_level ?? null,
        feeStatus: r.fee_status,
        feeTxnId: r.fee_txn_id,
        entryFee,
      };
    });
  }

  async function loadWaitlist() {
    const { data } = await supabase
      .from("waitlist_entries")
      .select("team_id, is_pro, profiles(id, full_name, avatar_url)")
      .eq("match_id", matchId)
      .order("is_pro", { ascending: false })
      .order("created_at", { ascending: true });

    return (data ?? []).map((w) => {
      const profile = w.profiles as unknown as { id: string; full_name: string; avatar_url: string | null };
      return {
        userId: profile.id,
        fullName: profile.full_name,
        avatarUrl: profile.avatar_url,
        isPro: w.is_pro,
        teamLabel: w.team_id === teamA.id ? "team_a" : "team_b",
      };
    });
  }

  [pendingRequests, waitlist] = await Promise.all([loadPendingRequests(), loadWaitlist()]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{match.title}</h1>
            <p className="mt-1 text-sm text-muted">Organized by {isOrganizer ? "you" : "another player"}</p>
          </div>
          <MatchStatusBadge status={match.status} />
        </div>

        {match.description && <p className="mt-4 text-sm text-foreground/80">{match.description}</p>}

        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
          <Field label="Ground" value={match.ground_name} />
          <Field label="City" value={match.city ?? "—"} />
          <Field label="Organizer phone" value={match.contact_phone ?? "—"} />
          <Field label="Date" value={formatMatchDate(match.match_date)} />
          <Field label="Time" value={formatMatchTime(match.start_time)} />
          <Field label="Format" value={labelFor(MATCH_FORMATS, match.format)} />
          <Field label="Ball Type" value={match.ball_type === "tennis" ? "Tennis Ball" : "Leather Ball"} />
          <Field label="Entry Fee" value={formatEntryFee(match.entry_fee)} />
          <Field
            label="Skill Level"
            value={match.skill_requirement ? labelFor(SKILL_LEVELS, match.skill_requirement) : "Any"}
          />
        </div>

        {match.ground_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={match.ground_image_url}
            alt={match.ground_name}
            className="mt-5 h-56 w-full rounded-xl object-cover"
          />
        )}

        {match.contact_phone && (
          <p className="mt-4 text-sm">
            📞{" "}
            <a href={`tel:${match.contact_phone}`} className="font-semibold text-lime-dim hover:underline">
              {match.contact_phone}
            </a>
          </p>
        )}

        {match.address && <p className="mt-2 text-xs text-muted">📍 {match.address}</p>}

        <div className="mt-5 max-w-sm">
          <NavigateToGroundButton
            groundName={match.ground_name}
            city={match.city}
            address={match.address}
            lat={match.lat}
            lng={match.lng}
            size="md"
            variant="primary"
          />
        </div>
      </div>

      <div className="mt-6">
        <MatchDetailsClient
          matchId={matchId}
          matchStatus={match.status}
          isOrganizer={isOrganizer}
          entryFee={match.entry_fee}
          upiId={match.upi_id}
          teamA={{
            id: teamA.id,
            label: "team_a",
            slotsTotal: teamA.slots_total,
            slotsFilled: teamA.slots_filled,
            participants: participantsFor(teamA.id),
          }}
          teamB={{
            id: teamB.id,
            label: "team_b",
            slotsTotal: teamB.slots_total,
            slotsFilled: teamB.slots_filled,
            participants: participantsFor(teamB.id),
          }}
          pendingRequests={isOrganizer ? pendingRequests : []}
          waitlist={waitlist}
          viewerParticipant={
            viewerParticipant
              ? {
                  participantId: viewerParticipant.id,
                  teamLabel: viewerParticipant.team_id === teamA.id ? "team_a" : "team_b",
                }
              : null
          }
          viewerPendingRequest={
            myRequest
              ? {
                  id: myRequest.id,
                  teamLabel: myRequest.team_id === teamA.id ? "team_a" : "team_b",
                  feeStatus: myRequest.fee_status,
                }
              : null
          }
        />
      </div>

      <MatchScorecard
        matchId={matchId}
        matchStatus={match.status}
        isOrganizer={isOrganizer}
        players={scorePlayers}
        initialInnings={scorecard}
      />
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  );
}
