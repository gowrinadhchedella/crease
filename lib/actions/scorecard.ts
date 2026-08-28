"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { BattingRow, BowlingRow, Dismissal } from "@/lib/scorecard";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

async function assertMatchCreator(matchId: string, userId: string) {
  const { supabase } = await requireUser();
  const { data: match } = await supabase
    .from("matches")
    .select("id, creator_id, status")
    .eq("id", matchId)
    .maybeSingle();
  if (!match) throw new Error("Match not found");
  if (match.creator_id !== userId) throw new Error("Only the match creator can manage the scorecard");
  return match;
}

export async function setMatchStatus(matchId: string, status: "live" | "completed" | "upcoming") {
  const { supabase, user } = await requireUser();
  await assertMatchCreator(matchId, user.id);

  const { error } = await supabase.from("matches").update({ status }).eq("id", matchId);
  if (error) throw new Error(error.message);

  if (status === "live") {
    // Ensure both innings shells exist for editing.
    const { data: existing } = await supabase
      .from("match_innings")
      .select("innings_number")
      .eq("match_id", matchId);
    const have = new Set((existing ?? []).map((r) => r.innings_number));
    const rows = [];
    if (!have.has(1)) {
      rows.push({ match_id: matchId, innings_number: 1, batting_team: "team_a" as const });
    }
    if (!have.has(2)) {
      rows.push({ match_id: matchId, innings_number: 2, batting_team: "team_b" as const });
    }
    if (rows.length) {
      const { error: inningsError } = await supabase.from("match_innings").insert(rows);
      if (inningsError) throw new Error(inningsError.message);
    }
  }

  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/matches");
  revalidatePath("/my-matches");
  revalidatePath("/dashboard");
}

export async function upsertInningsTotals(
  matchId: string,
  inningsId: string,
  totals: {
    battingTeam: "team_a" | "team_b";
    runs: number;
    wickets: number;
    overs: number;
    extras: number;
  }
) {
  const { supabase, user } = await requireUser();
  await assertMatchCreator(matchId, user.id);

  const { error } = await supabase
    .from("match_innings")
    .update({
      batting_team: totals.battingTeam,
      runs: totals.runs,
      wickets: totals.wickets,
      overs: totals.overs,
      extras: totals.extras,
      updated_at: new Date().toISOString(),
    })
    .eq("id", inningsId)
    .eq("match_id", matchId);

  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
}

export async function saveInningsScorecard(
  matchId: string,
  inningsId: string,
  payload: {
    battingTeam: "team_a" | "team_b";
    runs: number;
    wickets: number;
    overs: number;
    extras: number;
    batting: BattingRow[];
    bowling: BowlingRow[];
  }
) {
  const { supabase, user } = await requireUser();
  await assertMatchCreator(matchId, user.id);

  const { error: totalsError } = await supabase
    .from("match_innings")
    .update({
      batting_team: payload.battingTeam,
      runs: payload.runs,
      wickets: payload.wickets,
      overs: payload.overs,
      extras: payload.extras,
      updated_at: new Date().toISOString(),
    })
    .eq("id", inningsId)
    .eq("match_id", matchId);
  if (totalsError) throw new Error(totalsError.message);

  // Replace batting / bowling for this innings (simple & reliable for creator edits).
  const { error: delBat } = await supabase.from("batting_entries").delete().eq("innings_id", inningsId);
  if (delBat) throw new Error(delBat.message);
  const { error: delBowl } = await supabase.from("bowling_entries").delete().eq("innings_id", inningsId);
  if (delBowl) throw new Error(delBowl.message);

  if (payload.batting.length) {
    const { error } = await supabase.from("batting_entries").insert(
      payload.batting.map((b, i) => ({
        innings_id: inningsId,
        user_id: b.userId,
        guest_name: b.userId ? null : b.guestName ?? null,
        batting_order: b.battingOrder || i + 1,
        runs: b.runs,
        balls: b.balls,
        fours: b.fours,
        sixes: b.sixes,
        dismissal: b.dismissal as Dismissal,
      }))
    );
    if (error) throw new Error(error.message);
  }

  if (payload.bowling.length) {
    const { error } = await supabase.from("bowling_entries").insert(
      payload.bowling.map((b) => ({
        innings_id: inningsId,
        user_id: b.userId,
        guest_name: b.userId ? null : b.guestName ?? null,
        overs: b.overs,
        maidens: b.maidens,
        runs: b.runs,
        wickets: b.wickets,
      }))
    );
    if (error) throw new Error(error.message);
  }

  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/stats");
  revalidatePath("/explore");
}
