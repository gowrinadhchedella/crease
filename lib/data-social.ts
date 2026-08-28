import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { InningsData, ScorePlayer } from "@/lib/scorecard";

export type PlayerMatchCounts = {
  matchesPlayed: number;
  matchesCreated: number;
};

export async function getPlayerMatchCounts(userId: string): Promise<PlayerMatchCounts> {
  const supabase = await createClient();
  const [{ count: played }, { count: created }] = await Promise.all([
    supabase
      .from("match_participants")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("creator_id", userId),
  ]);
  return {
    matchesPlayed: played ?? 0,
    matchesCreated: created ?? 0,
  };
}

export async function getMatchScorecard(matchId: string): Promise<InningsData[]> {
  const supabase = await createClient();
  const { data: innings } = await supabase
    .from("match_innings")
    .select("*")
    .eq("match_id", matchId)
    .order("innings_number", { ascending: true });

  if (!innings?.length) return [];

  const ids = innings.map((i) => i.id);
  const [{ data: batting }, { data: bowling }] = await Promise.all([
    supabase.from("batting_entries").select("*").in("innings_id", ids).order("batting_order"),
    supabase.from("bowling_entries").select("*").in("innings_id", ids),
  ]);

  return innings.map((inn) => ({
    id: inn.id,
    inningsNumber: inn.innings_number as 1 | 2,
    battingTeam: inn.batting_team as "team_a" | "team_b",
    runs: inn.runs,
    wickets: inn.wickets,
    overs: Number(inn.overs),
    extras: inn.extras,
    batting: (batting ?? [])
      .filter((b) => b.innings_id === inn.id)
      .map((b) => ({
        id: b.id,
        userId: b.user_id,
        guestName: b.guest_name,
        battingOrder: b.batting_order,
        runs: b.runs,
        balls: b.balls,
        fours: b.fours,
        sixes: b.sixes,
        dismissal: b.dismissal as InningsData["batting"][number]["dismissal"],
      })),
    bowling: (bowling ?? [])
      .filter((b) => b.innings_id === inn.id)
      .map((b) => ({
        id: b.id,
        userId: b.user_id,
        guestName: b.guest_name,
        overs: Number(b.overs),
        maidens: b.maidens,
        runs: b.runs,
        wickets: b.wickets,
      })),
  }));
}

export async function getMatchScorePlayers(matchId: string): Promise<ScorePlayer[]> {
  const supabase = await createClient();
  const { data: teams } = await supabase.from("match_teams").select("id, label").eq("match_id", matchId);
  const { data: participants } = await supabase
    .from("match_participants")
    .select("user_id, team_id, profiles(full_name, avatar_url)")
    .eq("match_id", matchId);

  const teamMap = new Map((teams ?? []).map((t) => [t.id, t.label as "team_a" | "team_b"]));

  return (participants ?? []).map((p) => {
    const profile = p.profiles as unknown as { full_name: string; avatar_url: string | null };
    return {
      userId: p.user_id,
      fullName: profile?.full_name ?? "Player",
      avatarUrl: profile?.avatar_url ?? null,
      teamLabel: teamMap.get(p.team_id) ?? "team_a",
    };
  });
}

export type ExplorePost = {
  id: string;
  body: string;
  image_url: string | null;
  created_at: string;
  match_id: string | null;
  user: {
    id: string;
    full_name: string;
    username: string;
    avatar_url: string | null;
    is_pro: boolean;
  };
  match_title: string | null;
};

export async function getExplorePosts(limit = 40): Promise<ExplorePost[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select(
      "id, body, image_url, created_at, match_id, profiles!posts_user_id_fkey(id, full_name, username, avatar_url, is_pro), matches(title)"
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => {
    const profile = row.profiles as unknown as ExplorePost["user"];
    const match = row.matches as unknown as { title: string } | null;
    return {
      id: row.id,
      body: row.body,
      image_url: row.image_url,
      created_at: row.created_at,
      match_id: row.match_id,
      user: profile,
      match_title: match?.title ?? null,
    };
  });
}

export type LeaderboardBatter = {
  user_id: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
  is_pro: boolean;
  matches: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  average: number | null;
  strike_rate: number | null;
};

export type LeaderboardBowler = {
  user_id: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
  is_pro: boolean;
  matches: number;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number | null;
  average: number | null;
};

export async function getTopBatsmen(limit = 10): Promise<LeaderboardBatter[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("top_batsmen", { p_limit: limit });
  if (error || !data) return [];
  return data as LeaderboardBatter[];
}

export async function getTopBowlers(limit = 10): Promise<LeaderboardBowler[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("top_bowlers", { p_limit: limit });
  if (error || !data) return [];
  return data as LeaderboardBowler[];
}

export async function getPlayerCareerSnippet(userId: string) {
  const supabase = await createClient();
  const [{ data: batting }, { data: bowling }] = await Promise.all([
    supabase.from("batting_entries").select("runs, balls, fours, sixes, dismissal").eq("user_id", userId),
    supabase.from("bowling_entries").select("overs, maidens, runs, wickets").eq("user_id", userId),
  ]);

  const runs = (batting ?? []).reduce((s, r) => s + r.runs, 0);
  const balls = (batting ?? []).reduce((s, r) => s + r.balls, 0);
  const fours = (batting ?? []).reduce((s, r) => s + r.fours, 0);
  const sixes = (batting ?? []).reduce((s, r) => s + r.sixes, 0);
  const outs = (batting ?? []).filter(
    (r) => !["not_out", "did_not_bat", "retired"].includes(r.dismissal)
  ).length;
  const wickets = (bowling ?? []).reduce((s, r) => s + r.wickets, 0);
  const bowlRuns = (bowling ?? []).reduce((s, r) => s + r.runs, 0);
  const overs = (bowling ?? []).reduce((s, r) => s + Number(r.overs), 0);

  return {
    runs,
    balls,
    fours,
    sixes,
    battingAvg: outs ? Number((runs / outs).toFixed(1)) : null,
    strikeRate: balls ? Number(((runs * 100) / balls).toFixed(1)) : null,
    wickets,
    bowlRuns,
    overs: Number(overs.toFixed(1)),
    economy: overs ? Number((bowlRuns / overs).toFixed(1)) : null,
  };
}
