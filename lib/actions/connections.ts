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

export async function sendConnectionRequest(addresseeId: string) {
  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("connections")
    .insert({ requester_id: user.id, addressee_id: addresseeId });
  if (error) throw new Error(error.message);

  const { data: requester } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  await createNotification({
    userId: addresseeId,
    type: "connection_request_received",
    title: "New connection request",
    body: `${requester?.full_name ?? "Someone"} wants to connect.`,
    relatedUserId: user.id,
  });

  revalidatePath("/players");
  revalidatePath("/connections");
}

export async function acceptConnectionRequest(connectionId: string) {
  const { supabase, user } = await requireUser();

  const { data: connection, error } = await supabase
    .from("connections")
    .update({ status: "accepted", decided_at: new Date().toISOString() })
    .eq("id", connectionId)
    .eq("addressee_id", user.id)
    .select("requester_id")
    .single();
  if (error) throw new Error(error.message);

  const { data: me } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

  await createNotification({
    userId: connection.requester_id,
    type: "connection_request_accepted",
    title: "Connection accepted",
    body: `${me?.full_name ?? "Someone"} accepted your connection request.`,
    relatedUserId: user.id,
  });

  revalidatePath("/connections");
  revalidatePath("/players");
}

export async function rejectConnectionRequest(connectionId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("connections")
    .update({ status: "rejected", decided_at: new Date().toISOString() })
    .eq("id", connectionId)
    .eq("addressee_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/connections");
}

export async function removeConnection(connectionId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("connections")
    .delete()
    .eq("id", connectionId)
    .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);
  if (error) throw new Error(error.message);

  revalidatePath("/connections");
  revalidatePath("/players");
}
