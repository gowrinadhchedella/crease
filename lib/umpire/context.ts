import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export type RosterPlayer = { id: string; name: string; team: "team_a" | "team_b" };

export type MatchContext = {
  matchId: string;
  title: string;
  status: string;
  battingTeam: "team_a" | "team_b" | null;
  roster: RosterPlayer[];
  inningsNumber: number | null;
  score: number | null;
  wickets: number | null;
  overs: number | null;
  extras: number | null;
  lastEvent: {
    type: string;
    runs: number;
    extras: number;
    dismissedPlayer: string | null;
    striker: string | null;
    nonStriker: string | null;
    bowler: string | null;
  } | null;
};

export async function getMatchContext(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any>,
  matchId: string
): Promise<MatchContext | null> {
  const [{ data: match }, { data: teams }, { data: participants }, { data: innings }] = await Promise.all([
    supabase.from("matches").select("id, title, status").eq("id", matchId).maybeSingle(),
    supabase.from("match_teams").select("id, label").eq("match_id", matchId),
    supabase.from("match_participants").select("user_id, team_id, profiles(full_name)").eq("match_id", matchId),
    supabase.from("match_innings").select("id, innings_number, batting_team, runs, wickets, overs, extras").eq("match_id", matchId).order("innings_number"),
  ]);
  if (!match) return null;

  const teamMap = new Map((teams ?? []).map((team: { id: string; label: string }) => [team.id, team.label]));
  const roster: RosterPlayer[] = (participants ?? []).map((participant: { user_id: string; team_id: string; profiles: unknown }) => ({
    id: participant.user_id,
    name: (participant.profiles as unknown as { full_name: string } | null)?.full_name ?? "Player",
    team: (teamMap.get(participant.team_id) ?? "team_a") as "team_a" | "team_b",
  }));

  const liveInnings = (innings ?? [])[(innings ?? []).length - 1] ?? null;

  const { data: lastEventRow } = await supabase
    .from("match_delivery_events" as never)
    .select("event_type, runs, extras, dismissed_player, striker_id, non_striker_id, bowler_id, striker_name, non_striker_name, bowler_name")
    .eq("match_id", matchId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle() as {
      data: {
        event_type: string;
        runs: number;
        extras: number;
        dismissed_player: string | null;
        striker_id: string | null;
        non_striker_id: string | null;
        bowler_id: string | null;
        striker_name: string | null;
        non_striker_name: string | null;
        bowler_name: string | null;
      } | null;
    };

  const playerName = (id: string | null, guestName: string | null) =>
    id ? roster.find((p) => p.id === id)?.name ?? null : guestName;

  return {
    matchId,
    title: match.title,
    status: match.status,
    battingTeam: liveInnings?.batting_team ?? null,
    roster,
    inningsNumber: liveInnings?.innings_number ?? null,
    score: liveInnings?.runs ?? null,
    wickets: liveInnings?.wickets ?? null,
    overs: liveInnings?.overs ?? null,
    extras: liveInnings?.extras ?? null,
    lastEvent: lastEventRow
      ? {
          type: lastEventRow.event_type,
          runs: lastEventRow.runs,
          extras: lastEventRow.extras,
          dismissedPlayer: lastEventRow.dismissed_player,
          striker: playerName(lastEventRow.striker_id, lastEventRow.striker_name),
          nonStriker: playerName(lastEventRow.non_striker_id, lastEventRow.non_striker_name),
          bowler: playerName(lastEventRow.bowler_id, lastEventRow.bowler_name),
        }
      : null,
  };
}
