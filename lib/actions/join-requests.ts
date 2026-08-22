"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

export async function acceptJoinRequest(matchId: string, requestId: string) {
  const { supabase } = await requireClient();

  const { data: req } = await supabase
    .from("join_requests")
    .select("id, fee_status, matches!inner(entry_fee)")
    .eq("id", requestId)
    .eq("match_id", matchId)
    .maybeSingle();

  if (!req) throw new Error("Join request not found");

  const entryFee = (req.matches as unknown as { entry_fee: number }).entry_fee ?? 0;
  if (entryFee > 0 && req.fee_status === "unpaid") {
    throw new Error("Wait until the player marks the entry fee as paid");
  }

  const { data, error } = await supabase.rpc("accept_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);

  revalidatePath(`/matches/${matchId}`);
  return data as string;
}

export async function rejectJoinRequest(matchId: string, requestId: string) {
  const { supabase } = await requireClient();
  const { error } = await supabase.rpc("reject_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
}

export async function cancelJoinRequest(matchId: string, requestId: string) {
  const { supabase } = await requireClient();
  const { error } = await supabase.rpc("cancel_join_request", { p_request_id: requestId });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
}

export async function markJoinFeePaid(matchId: string, requestId: string) {
  const { supabase, user } = await requireClient();

  const { data: req } = await supabase
    .from("join_requests")
    .select("id, requester_id, fee_status, status, matches!inner(creator_id, title, entry_fee)")
    .eq("id", requestId)
    .eq("match_id", matchId)
    .maybeSingle();

  if (!req) throw new Error("Join request not found");
  if (req.requester_id !== user.id) throw new Error("Not authorized");
  if (req.status !== "pending") throw new Error("Request is no longer pending");
  if (req.fee_status !== "unpaid") throw new Error("Fee is not awaiting payment");

  const { error } = await supabase.rpc("mark_join_fee_paid", { p_request_id: requestId });
  if (error) throw new Error(error.message);

  const match = req.matches as unknown as { creator_id: string; title: string; entry_fee: number };
  const { data: requester } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

  const { createNotification } = await import("@/lib/notify");
  await createNotification({
    userId: match.creator_id,
    type: "match_fee_claimed",
    title: "Entry fee marked as paid",
    body: `${requester?.full_name ?? "A player"} says they paid ₹${match.entry_fee} for ${match.title}. Review and accept if the payment looks correct.`,
    matchId,
    relatedUserId: user.id,
    linkUrl: `/matches/${matchId}`,
  });

  revalidatePath(`/matches/${matchId}`);
}

export async function removeParticipant(matchId: string, participantId: string, reason?: string) {
  const { supabase } = await requireClient();
  const { error } = await supabase.rpc("remove_participant", {
    p_participant_id: participantId,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/my-matches");
}

export async function cancelMatch(matchId: string, reason?: string) {
  const { supabase } = await requireClient();
  const { error } = await supabase.rpc("cancel_match", { p_match_id: matchId, p_reason: reason });
  if (error) throw new Error(error.message);
  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/matches");
  revalidatePath("/my-matches");
}
