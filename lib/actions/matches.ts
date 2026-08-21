"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createMatchSchema } from "@/lib/validations/match";

export type MatchActionState = { error: string | null };

function firstIssue(result: { success: false; error: { issues: { message: string }[] } }) {
  return result.error.issues[0]?.message ?? "Invalid input";
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

export async function createMatch(
  _prev: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  const parsed = createMatchSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    groundName: formData.get("groundName"),
    address: formData.get("address"),
    city: formData.get("city"),
    lat: formData.get("lat") || undefined,
    lng: formData.get("lng") || undefined,
    matchDate: formData.get("matchDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    format: formData.get("format"),
    overs: formData.get("overs") || undefined,
    ballType: formData.get("ballType"),
    entryFee: formData.get("entryFee") || 0,
    playersPerTeam: formData.get("playersPerTeam"),
    skillRequirement: formData.get("skillRequirement"),
    existingTeamACount: formData.get("existingTeamACount") || 0,
    existingTeamBCount: formData.get("existingTeamBCount") || 0,
  });
  if (!parsed.success) return { error: firstIssue(parsed) };

  const { supabase, user } = await requireUser();
  const d = parsed.data;

  const teamACount = Math.min(Math.max(d.existingTeamACount, 0), d.playersPerTeam);
  const teamBCount = Math.min(Math.max(d.existingTeamBCount, 0), d.playersPerTeam);

  const { data: match, error } = await supabase
    .from("matches")
    .insert({
      creator_id: user.id,
      title: d.title,
      description: d.description || null,
      ground_name: d.groundName,
      address: d.address || null,
      city: d.city || null,
      lat: d.lat ?? null,
      lng: d.lng ?? null,
      match_date: d.matchDate,
      start_time: d.startTime,
      end_time: d.endTime || null,
      format: d.format,
      overs: d.overs ?? null,
      ball_type: d.ballType,
      entry_fee: d.entryFee,
      players_per_team: d.playersPerTeam,
      skill_requirement: d.skillRequirement || null,
    })
    .select("id")
    .single();

  if (error || !match) return { error: error?.message ?? "Could not create match" };

  // match_teams/match_participants have no client-facing write policy by
  // design — this trusted function seeds the creator's own slot and any
  // already-confirmed offline players.
  const { error: initError } = await supabase.rpc("initialize_match_teams", {
    p_match_id: match.id,
    p_existing_team_a_count: teamACount,
    p_existing_team_b_count: teamBCount,
  });
  if (initError) return { error: initError.message };

  revalidatePath("/matches");
  revalidatePath("/my-matches");
  redirect(`/matches/${match.id}`);
}

export async function requestToJoin(matchId: string, teamId: string, message?: string) {
  const { supabase, user } = await requireUser();

  // is_pro is intentionally omitted here — a DB trigger (0022) sets the real
  // value from profiles.is_pro server-side, so client input can't spoof it.
  const { error } = await supabase.from("join_requests").insert({
    match_id: matchId,
    team_id: teamId,
    requester_id: user.id,
    message: message || null,
  });
  if (error) throw new Error(error.message.includes("duplicate") ? "You already have a pending request for this match" : error.message);

  const { data: match } = await supabase.from("matches").select("creator_id, title").eq("id", matchId).maybeSingle();
  const { data: requester } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

  if (match) {
    const { createNotification } = await import("@/lib/notify");
    await createNotification({
      userId: match.creator_id,
      type: "join_request_received",
      title: "New join request",
      body: `${requester?.full_name ?? "A player"} requested to join ${match.title}.`,
      matchId,
      relatedUserId: user.id,
    });
  }

  revalidatePath(`/matches/${matchId}`);
}

export async function leaveMatch(participantId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("remove_participant", { p_participant_id: participantId });
  if (error) throw new Error(error.message);
  revalidatePath("/matches");
  revalidatePath("/my-matches");
}
