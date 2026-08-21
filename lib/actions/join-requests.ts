"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return supabase;
}

export async function acceptJoinRequest(matchId: string, requestId: string) {
  const supabase = await requireClient();
  const { data, error } = await supabase.rpc("accept_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
  return data as string;
}

export async function rejectJoinRequest(matchId: string, requestId: string) {
  const supabase = await requireClient();
  const { error } = await supabase.rpc("reject_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
}

export async function cancelJoinRequest(matchId: string, requestId: string) {
  const supabase = await requireClient();
  const { error } = await supabase.rpc("cancel_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
}

export async function removeParticipant(matchId: string, participantId: string, reason?: string) {
  const supabase = await requireClient();
  const { error } = await supabase.rpc("remove_participant", {
    p_participant_id: participantId,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/my-matches");
}

export async function cancelMatch(matchId: string, reason?: string) {
  const supabase = await requireClient();
  const { error } = await supabase.rpc("cancel_match", { p_match_id: matchId, p_reason: reason });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/matches");
  revalidatePath("/my-matches");
}
