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

function normalizeTxnId(raw: string) {
  return raw.trim().replace(/\s+/g, "");
}

export async function acceptJoinRequest(matchId: string, requestId: string) {
  const { supabase } = await requireClient();

  const { data: req } = await supabase
    .from("join_requests")
    .select("id, fee_status, fee_txn_id, matches!inner(entry_fee)")
    .eq("id", requestId)
    .eq("match_id", matchId)
    .maybeSingle();

  if (!req) throw new Error("Join request not found");

  const entryFee = (req.matches as unknown as { entry_fee: number }).entry_fee ?? 0;
  if (entryFee > 0) {
    if (req.fee_status !== "claimed_paid" && req.fee_status !== "confirmed") {
      throw new Error("Accept unlocks only after the player pays and submits a transaction ID");
    }
    if (!req.fee_txn_id) {
      throw new Error("Missing payment transaction ID — ask the player to resubmit payment proof");
    }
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

export async function markJoinFeePaid(matchId: string, requestId: string, txnId: string) {
  const { supabase, user } = await requireClient();

  const cleaned = normalizeTxnId(txnId);
  if (cleaned.length < 6) {
    throw new Error("Enter a valid UPI transaction ID (at least 6 characters)");
  }
  if (cleaned.length > 64) {
    throw new Error("Transaction ID is too long");
  }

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

  const { error } = await supabase.rpc("mark_join_fee_paid", {
    p_request_id: requestId,
    p_txn_id: cleaned,
  });
  if (error) throw new Error(error.message);

  const match = req.matches as unknown as { creator_id: string; title: string; entry_fee: number };
  const { data: requester } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const name = requester?.full_name ?? "A player";

  const { createNotification } = await import("@/lib/notify");
  // For paid matches, creator is notified here (after payment proof), not at request time.
  await createNotification({
    userId: match.creator_id,
    type: "join_request_received",
    title: "Paid join request",
    body: `${name} paid ₹${match.entry_fee} for ${match.title} (Txn: ${cleaned}) and is waiting for acceptance.`,
    matchId,
    relatedUserId: user.id,
    linkUrl: `/matches/${matchId}`,
  });
  await createNotification({
    userId: match.creator_id,
    type: "match_fee_claimed",
    title: "Entry fee marked as paid",
    body: `${name} submitted UPI txn ${cleaned} for ₹${match.entry_fee}. Verify and accept if correct.`,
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
