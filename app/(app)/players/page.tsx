import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, getConnectionsMap, connectionStateFor } from "@/lib/data";
import { PlayerCard, type DiscoverablePlayer } from "@/components/players/PlayerCard";
import { FilterPanel } from "@/components/players/FilterPanel";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata = { title: "Find Players" };

type SearchParams = {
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
    players = (data ?? []) as DiscoverablePlayer[];
  } else {
    const { data } = await supabase
      .from("profiles")
      .select(
        "id, full_name, username, avatar_url, city, is_pro, cricket_details(role, skill_level, ball_preference, availability_status)"
      )
      .eq("onboarding_completed", true)
      .limit(60);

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
      };
    });
  }

  players = players.filter((p) => p.id !== currentUser?.id);
  if (params.role) players = players.filter((p) => p.role === params.role);
  if (params.skill) players = players.filter((p) => p.skill_level === params.skill);
  if (params.availability) players = players.filter((p) => p.availability_status === params.availability);

  const connections = currentUser ? await getConnectionsMap(currentUser.id) : new Map();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">Find Players</h1>
      <p className="mt-1 text-sm text-muted">Discover nearby cricketers ready to play.</p>

      <div className="mt-5">
        <FilterPanel />
      </div>

      {players.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              connectionState={
                currentUser ? connectionStateFor(currentUser.id, player.id, connections.get(player.id)) : undefined
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          icon="🔍"
          title="No players found"
          description="Try adjusting your filters or expanding your search radius."
        />
      )}
    </div>
  );
}
