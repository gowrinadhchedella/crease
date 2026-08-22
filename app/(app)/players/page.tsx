import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, getConnectionsMap, connectionStateFor } from "@/lib/data";
import { PlayerCard, type DiscoverablePlayer } from "@/components/players/PlayerCard";
import { FilterPanel } from "@/components/players/FilterPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import { Suspense } from "react";

export const metadata = { title: "Find Players" };

type SearchParams = {
  q?: string;
  role?: string;
  skill?: string;
  ball?: string;
  availability?: string;
  lat?: string;
  lng?: string;
  radius?: string;
};

export default async function FindPlayersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const currentUser = await getCurrentUser();

  let players: DiscoverablePlayer[] = [];

  if (params.lat && params.lng) {
    const { data } = await supabase.rpc("nearby_players", {
      p_lat: Number(params.lat),
      p_lng: Number(params.lng),
      p_radius_km: Number(params.radius ?? 25),
    });
    players = (data ?? []).map((p) => ({
      ...p,
      distance_km: typeof p.distance_km === "number" ? p.distance_km : null,
    })) as DiscoverablePlayer[];
  } else {
    const { data } = await supabase
      .from("profiles")
      .select(
        "id, full_name, username, avatar_url, city, is_pro, cricket_details(role, skill_level, ball_preference, availability_status)"
      )
      .eq("onboarding_completed", true)
      .limit(80);

    players = (data ?? []).map((p) => {
      const cd = Array.isArray(p.cricket_details) ? p.cricket_details[0] : p.cricket_details;
      return {
        id: p.id,
        full_name: p.full_name,
        username: p.username,
        avatar_url: p.avatar_url,
        city: p.city,
        is_pro: p.is_pro,
        role: cd?.role ?? null,
        skill_level: cd?.skill_level ?? null,
        availability_status: cd?.availability_status ?? null,
        ball_preference: cd?.ball_preference ?? null,
      };
    });
  }

  players = players.filter((p) => p.id !== currentUser?.id);

  const q = params.q?.trim().toLowerCase();
  if (q) {
    players = players.filter(
      (p) =>
        p.full_name.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q) ||
        (p.city?.toLowerCase().includes(q) ?? false)
    );
  }
  if (params.role) players = players.filter((p) => p.role === params.role);
  if (params.skill) players = players.filter((p) => p.skill_level === params.skill);
  if (params.availability) players = players.filter((p) => p.availability_status === params.availability);
  if (params.ball) players = players.filter((p) => p.ball_preference === params.ball);

  // Attach join/create counts for the visible list.
  if (players.length) {
    const ids = players.map((p) => p.id);
    const [{ data: joinedRows }, { data: createdRows }] = await Promise.all([
      supabase.from("match_participants").select("user_id").in("user_id", ids),
      supabase.from("matches").select("creator_id").in("creator_id", ids),
    ]);
    const playedMap = new Map<string, number>();
    for (const row of joinedRows ?? []) {
      playedMap.set(row.user_id, (playedMap.get(row.user_id) ?? 0) + 1);
    }
    const createdMap = new Map<string, number>();
    for (const row of createdRows ?? []) {
      createdMap.set(row.creator_id, (createdMap.get(row.creator_id) ?? 0) + 1);
    }
    players = players.map((p) => ({
      ...p,
      matches_played: playedMap.get(p.id) ?? 0,
      matches_created: createdMap.get(p.id) ?? 0,
    }));
  }

  const connections = currentUser ? await getConnectionsMap(currentUser.id) : new Map();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Find Players</h1>
      <p className="mt-1 text-sm text-muted">
        Search cricketers, connect with them, and sort by exact distance with Near Me.
      </p>

      <div className="mt-5">
        <Suspense fallback={null}>
          <FilterPanel />
        </Suspense>
      </div>

      {players.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              connectionState={
                currentUser
                  ? connectionStateFor(currentUser.id, player.id, connections.get(player.id))
                  : undefined
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          icon="🔍"
          title="No players found"
          description="Try another search, adjust filters, or tap Near Me to find players around you."
        />
      )}
    </div>
  );
}
