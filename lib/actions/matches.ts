"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createMatchSchema } from "@/lib/validations/match";
import { assertCanCreateMatch, assertCanRequestJoin } from "@/lib/pro-limits";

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
    contactPhone: formData.get("contactPhone"),
    groundImageUrl: formData.get("groundImageUrl"),
    lat: formData.get("lat") || undefined,
    lng: formData.get("lng") || undefined,
    matchDate: formData.get("matchDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    timezone: formData.get("timezone") || undefined,
    format: formData.get("format"),
    overs: formData.get("overs") || undefined,
    ballType: formData.get("ballType"),
    entryFee: formData.get("entryFee") || 0,
    upiId: formData.get("upiId") || undefined,
    playersPerTeam: formData.get("playersPerTeam"),
    skillRequirement: formData.get("skillRequirement"),
    existingTeamACount: formData.get("existingTeamACount") || 0,
    existingTeamBCount: formData.get("existingTeamBCount") || 0,
  });
  if (!parsed.success) return { error: firstIssue(parsed) };

  const { supabase, user } = await requireUser();

  try {
    await assertCanCreateMatch(user.id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Match create limit reached" };
  }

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
      contact_phone: d.contactPhone || null,
      ground_image_url: d.groundImageUrl || null,
      lat: d.lat ?? null,
      lng: d.lng ?? null,
      match_date: d.matchDate,
      start_time: d.startTime,
      end_time: d.endTime || null,
      timezone: d.timezone,
      format: d.format,
      overs: d.overs ?? null,
      ball_type: d.ballType,
      entry_fee: d.entryFee,
      upi_id: d.entryFee > 0 ? d.upiId || null : null,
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

  await assertCanRequestJoin(user.id);

  const { data: existing } = await supabase
    .from("join_requests")
    .select("id, status")
    .eq("match_id", matchId)
    .eq("requester_id", user.id)
    .eq("status", "pending")
    .maybeSingle();

  if (existing) {
    throw new Error("You already have a pending request for this match");
  }

  const { data: alreadyIn } = await supabase
    .from("match_participants")
    .select("id")
    .eq("match_id", matchId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (alreadyIn) {
    throw new Error("You are already in this match");
  }

  // is_pro is intentionally omitted here — a DB trigger (0022) sets the real
  // value from profiles.is_pro server-side, so client input can't spoof it.
  const { data: matchMeta } = await supabase
    .from("matches")
    .select("creator_id, title, entry_fee")
    .eq("id", matchId)
    .maybeSingle();

  if (!matchMeta) throw new Error("Match not found");
  if (matchMeta.creator_id === user.id) throw new Error("You cannot join your own match");

  const feeStatus = (matchMeta.entry_fee ?? 0) > 0 ? "unpaid" : "not_required";

  const { error } = await supabase.from("join_requests").insert({
    match_id: matchId,
    team_id: teamId,
    requester_id: user.id,
    message: message || null,
    fee_status: feeStatus,
  });
  if (error) {
    throw new Error(
      error.message.includes("duplicate")
        ? "You already have a pending request for this match"
        : error.message
    );
  }

  const { data: requester } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

  const { createNotification } = await import("@/lib/notify");

  // Free matches: notify creator immediately.
  // Paid matches: creator is notified only after joiner submits UPI txn + marks paid.
  if (feeStatus === "not_required") {
    await createNotification({
      userId: matchMeta.creator_id,
      type: "join_request_received",
      title: "New join request",
      body: `${requester?.full_name ?? "A player"} requested to join ${matchMeta.title}.`,
      matchId,
      relatedUserId: user.id,
      linkUrl: `/matches/${matchId}`,
    });
  }

  await createNotification({
    userId: user.id,
    type: "join_request_sent",
    title: feeStatus === "unpaid" ? "Pay entry fee to continue" : "Join request sent",
    body:
      feeStatus === "unpaid"
        ? `Pay ₹${matchMeta.entry_fee} via the organizer’s UPI QR, enter the transaction ID, then submit. Your request reaches the organizer only after payment.`
        : `Your request for ${matchMeta.title} was sent. Waiting for the organizer to accept.`,
    matchId,
    relatedUserId: matchMeta.creator_id,
    linkUrl: `/matches/${matchId}`,
  });

  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/matches");
  revalidatePath("/dashboard");
}

export async function leaveMatch(participantId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("remove_participant", { p_participant_id: participantId });
  if (error) throw new Error(error.message);
  revalidatePath("/matches");
  revalidatePath("/my-matches");
}

export async function uploadGroundImage(
  formData: FormData
): Promise<{ error: string | null; url?: string }> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { error: "No file selected" };
  if (!file.type.startsWith("image/")) return { error: "Please upload an image" };
  if (file.size > 5 * 1024 * 1024) return { error: "Image must be under 5MB" };

  const { supabase, user } = await requireUser();

  try {
    const { uploadImageToCloudinary, isCloudinaryConfigured } = await import("@/lib/cloudinary");

    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageToCloudinary(file, {
        folder: "grounds",
        publicId: `${user.id}-${Date.now()}`,
        overwrite: false,
      });
      return { error: null, url: uploaded.url };
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${Date.now()}-ground.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("grounds")
      .upload(path, file, { upsert: false, cacheControl: "3600" });
    if (uploadError) return { error: uploadError.message };
    const {
      data: { publicUrl },
    } = supabase.storage.from("grounds").getPublicUrl(path);
    return { error: null, url: `${publicUrl}?v=${Date.now()}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not upload ground photo" };
  }
}
