"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notify";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

export async function sendInvitation(matchId: string, inviteeId: string, teamId?: string, message?: string) {
  const { supabase, user } = await requireUser();

  const { data: match } = await supabase.from("matches").select("title, creator_id").eq("id", matchId).maybeSingle();
  if (!match || match.creator_id !== user.id) throw new Error("Only the match organizer can invite players");

  const { error } = await supabase.from("match_invitations").insert({
    match_id: matchId,
    team_id: teamId ?? null,
    inviter_id: user.id,
    invitee_id: inviteeId,
    message: message || null,
  });
  if (error) {
    throw new Error(
      error.message.includes("duplicate") ? "This player already has a pending invitation" : error.message
    );
  }

  await createNotification({
    userId: inviteeId,
    type: "invitation_received",
    title: "Match invitation",
    body: `You've been invited to join ${match.title}.`,
    matchId,
    relatedUserId: user.id,
  });

  revalidatePath(`/matches/${matchId}`);
  revalidatePath("/my-matches");
}

export async function respondToInvitation(invitationId: string, accept: boolean) {
  const { supabase } = await requireUser();

  if (accept) {
    const { data, error } = await supabase.rpc("accept_invitation", { p_invitation_id: invitationId });
    if (error) throw new Error(error.message);
    revalidatePath("/my-matches");
    return data as string;
  }

  const { error } = await supabase.rpc("decline_invitation", { p_invitation_id: invitationId });
  if (error) throw new Error(error.message);
  revalidatePath("/my-matches");
  return "declined";
}
