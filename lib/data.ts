import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/types/database.types";

export type Profile = Tables<"profiles">;
export type CricketDetails = Tables<"cricket_details">;
export type Match = Tables<"matches">;
export type MatchTeam = Tables<"match_teams">;
export type MatchWithTeams = Match & { match_teams: MatchTeam[] };

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, cricket_details(*)")
    .eq("id", user.id)
    .maybeSingle();

  return profile as (Profile & { cricket_details: CricketDetails | null }) | null;
}

export async function getUnreadNotificationCount(userId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  return count ?? 0;
}

export type ConnectionRow = Tables<"connections">;

/** Map of otherUserId -> connection row, covering every connection the given user is part of. */
export async function getConnectionsMap(userId: string): Promise<Map<string, ConnectionRow>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("connections")
    .select("*")
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);

  const map = new Map<string, ConnectionRow>();
  for (const row of data ?? []) {
    const otherId = row.requester_id === userId ? row.addressee_id : row.requester_id;
    map.set(otherId, row);
  }
  return map;
}

export function connectionStateFor(
  currentUserId: string,
  otherUserId: string,
  connection: ConnectionRow | undefined
): { status: "none" } | { status: "pending_sent" | "pending_received" | "accepted"; connectionId: string } {
  if (!connection) return { status: "none" };
  if (connection.status === "rejected") return { status: "none" };
  if (connection.status === "accepted") return { status: "accepted", connectionId: connection.id };

  const isRequester = connection.requester_id === currentUserId;
  return { status: isRequester ? "pending_sent" : "pending_received", connectionId: connection.id };
}

export async function getMyCreatedUpcomingMatches(userId: string): Promise<MatchWithTeams[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("matches")
    .select("*, match_teams(*)")
    .eq("creator_id", userId)
    .eq("status", "upcoming")
    .order("match_date", { ascending: true });

  return (data as MatchWithTeams[]) ?? [];
}

export async function getFeaturedMatches(limit = 6): Promise<MatchWithTeams[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return [];
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("matches")
    .select("*, match_teams(*)")
    .eq("status", "upcoming")
    .order("match_date", { ascending: true })
    .limit(limit);

  return (data as MatchWithTeams[]) ?? [];
}
