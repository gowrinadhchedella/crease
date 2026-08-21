import "server-only";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/types/database.types";

// For use only from trusted Server Actions after the caller's own authority
// has already been checked (e.g. "is this connection request addressed to
// me?"). This intentionally bypasses RLS via the service-role client — do
// not expose this helper's parameters to unvalidated client input.
export async function createNotification(params: {
  userId: string;
  type: Enums<"notification_type">;
  title: string;
  body?: string;
  matchId?: string;
  relatedUserId?: string;
  linkUrl?: string;
}) {
  const supabase = createServiceRoleClient();
  await supabase.from("notifications").insert({
    user_id: params.userId,
    type: params.type,
    title: params.title,
    body: params.body ?? null,
    related_match_id: params.matchId ?? null,
    related_user_id: params.relatedUserId ?? null,
    link_url: params.linkUrl ?? null,
  });
}
