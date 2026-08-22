import { createClient } from "@/lib/supabase/server";
import { FREE_JOIN_REQUEST_LIMIT, FREE_MATCH_CREATE_LIMIT } from "@/lib/constants";

export type ProUsage = {
  isPro: boolean;
  matchesCreatedThisMonth: number;
  joinRequestsThisMonth: number;
  matchCreateLimit: number | null;
  joinRequestLimit: number | null;
  matchesRemaining: number | null;
  joinsRemaining: number | null;
};

function monthStartIso() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export async function getProUsage(userId: string): Promise<ProUsage> {
  const supabase = await createClient();

  const [{ data: profile }, { count: createdCount }, { count: joinCount }] = await Promise.all([
    supabase.from("profiles").select("is_pro").eq("id", userId).maybeSingle(),
    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("creator_id", userId)
      .gte("created_at", monthStartIso()),
    supabase
      .from("join_requests")
      .select("*", { count: "exact", head: true })
      .eq("requester_id", userId)
      .gte("created_at", monthStartIso()),
  ]);

  const isPro = Boolean(profile?.is_pro);
  const matchesCreatedThisMonth = createdCount ?? 0;
  const joinRequestsThisMonth = joinCount ?? 0;

  if (isPro) {
    return {
      isPro: true,
      matchesCreatedThisMonth,
      joinRequestsThisMonth,
      matchCreateLimit: null,
      joinRequestLimit: null,
      matchesRemaining: null,
      joinsRemaining: null,
    };
  }

  return {
    isPro: false,
    matchesCreatedThisMonth,
    joinRequestsThisMonth,
    matchCreateLimit: FREE_MATCH_CREATE_LIMIT,
    joinRequestLimit: FREE_JOIN_REQUEST_LIMIT,
    matchesRemaining: Math.max(FREE_MATCH_CREATE_LIMIT - matchesCreatedThisMonth, 0),
    joinsRemaining: Math.max(FREE_JOIN_REQUEST_LIMIT - joinRequestsThisMonth, 0),
  };
}

export async function assertCanCreateMatch(userId: string) {
  const usage = await getProUsage(userId);
  if (usage.isPro) return usage;
  if ((usage.matchesRemaining ?? 0) <= 0) {
    throw new Error(
      `Free plan allows ${FREE_MATCH_CREATE_LIMIT} matches per month. Upgrade to Crease Pro for unlimited matches.`
    );
  }
  return usage;
}

export async function assertCanRequestJoin(userId: string) {
  const usage = await getProUsage(userId);
  if (usage.isPro) return usage;
  if ((usage.joinsRemaining ?? 0) <= 0) {
    throw new Error(
      `Free plan allows ${FREE_JOIN_REQUEST_LIMIT} join requests per month. Upgrade to Crease Pro for unlimited joins and priority.`
    );
  }
  return usage;
}

export type MatchJoinStatus = "none" | "pending" | "joined" | "organizer";

/** Map of matchId -> whether the user already joined / requested / owns it. */
export async function getMatchJoinStatusMap(userId: string): Promise<Map<string, MatchJoinStatus>> {
  const supabase = await createClient();
  const map = new Map<string, MatchJoinStatus>();

  const [{ data: created }, { data: participating }, { data: pending }] = await Promise.all([
    supabase.from("matches").select("id").eq("creator_id", userId),
    supabase.from("match_participants").select("match_id").eq("user_id", userId),
    supabase
      .from("join_requests")
      .select("match_id")
      .eq("requester_id", userId)
      .eq("status", "pending"),
  ]);

  for (const row of created ?? []) map.set(row.id, "organizer");
  for (const row of participating ?? []) {
    if (!map.has(row.match_id)) map.set(row.match_id, "joined");
  }
  for (const row of pending ?? []) {
    if (!map.has(row.match_id)) map.set(row.match_id, "pending");
  }

  return map;
}
