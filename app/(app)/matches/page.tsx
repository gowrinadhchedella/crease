import { createClient } from "@/lib/supabase/server";
import type { MatchWithTeams } from "@/lib/data";
import { MatchCard, type MatchWithDistance } from "@/components/matches/MatchCard";
import { MatchFilterPanel } from "@/components/matches/MatchFilterPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { NavigateToGroundButton } from "@/components/location/NavigateToGroundButton";
import { formatDistance } from "@/lib/geo";
import { getCurrentUser } from "@/lib/data";
import { getMatchJoinStatusMap, getProUsage } from "@/lib/pro-limits";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { Suspense } from "react";

export const metadata = { title: "Find Matches" };

type SearchParams = {
  format?: string;
  ball?: string;
  ground?: string;
  lat?: string;
  lng?: string;
  radius?: string;
};

type GroundRow = {
  ground_name: string;
  city: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  matchCount: number;
  distance_km?: number | null;
};

export default async function FindMatchesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const currentUser = await getCurrentUser();
  const [joinStatusMap, usage] = await Promise.all([
    currentUser ? getMatchJoinStatusMap(currentUser.id) : Promise.resolve(new Map()),
    currentUser ? getProUsage(currentUser.id) : Promise.resolve(null),
  ]);

  let matches: MatchWithDistance[] = [];

  if (params.lat && params.lng) {
    const { data: nearby } = await supabase.rpc("nearby_matches", {
      p_lat: Number(params.lat),
      p_lng: Number(params.lng),
      p_radius_km: Number(params.radius ?? 25),
    });

    const ids = (nearby ?? []).map((m) => m.id);
    if (ids.length > 0) {
      const { data: teams } = await supabase.from("match_teams").select("*").in("match_id", ids);
      matches = (nearby ?? []).map((m) => ({
        ...m,
        distance_km: typeof m.distance_km === "number" ? m.distance_km : null,
        match_teams: (teams ?? []).filter((t) => t.match_id === m.id),
      })) as unknown as MatchWithDistance[];
    }
  } else {
    const { data } = await supabase
      .from("matches")
      .select("*, match_teams(*)")
      .eq("status", "upcoming")
      .order("match_date", { ascending: true })
      .limit(40);
    matches = (data as MatchWithTeams[]) ?? [];
  }

  const lifecycle = await Promise.all(
    matches.map(async (match) => {
      const { data } = await supabase.rpc("sync_match_status" as never, { p_match_id: match.id } as never);
      return [match.id, data ?? match.status] as const;
    })
  );
  const statusByMatchId = new Map(lifecycle);
  matches = matches
    .map((match) => ({ ...match, status: statusByMatchId.get(match.id) ?? match.status }))
    .filter((match) => match.status === "upcoming");

  if (params.format) matches = matches.filter((m) => m.format === params.format);
  if (params.ball) matches = matches.filter((m) => m.ball_type === params.ball);

  const groundQ = params.ground?.trim().toLowerCase();
  if (groundQ) {
    matches = matches.filter(
      (m) =>
        m.ground_name.toLowerCase().includes(groundQ) ||
        m.title.toLowerCase().includes(groundQ) ||
        (m.city?.toLowerCase().includes(groundQ) ?? false) ||
        (m.address?.toLowerCase().includes(groundQ) ?? false)
    );
  }

  const groundMap = new Map<string, GroundRow>();
  for (const m of matches) {
    const key = `${m.ground_name}::${m.city ?? ""}`.toLowerCase();
    const existing = groundMap.get(key);
    if (existing) {
      existing.matchCount += 1;
      if (
        typeof m.distance_km === "number" &&
        (existing.distance_km == null || m.distance_km < existing.distance_km)
      ) {
        existing.distance_km = m.distance_km;
        existing.lat = m.lat;
        existing.lng = m.lng;
        existing.address = m.address;
      }
    } else {
      groundMap.set(key, {
        ground_name: m.ground_name,
        city: m.city,
        address: m.address,
        lat: m.lat,
        lng: m.lng,
        matchCount: 1,
        distance_km: typeof m.distance_km === "number" ? m.distance_km : null,
      });
    }
  }
  const grounds = Array.from(groundMap.values()).sort((a, b) => {
    if (a.distance_km != null && b.distance_km != null) return a.distance_km - b.distance_km;
    if (a.distance_km != null) return -1;
    if (b.distance_km != null) return 1;
    return a.ground_name.localeCompare(b.ground_name);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Find Matches & Grounds</h1>
          <p className="mt-1 text-sm text-muted">
            Search grounds, join matches nearby, and navigate with turn-by-turn directions.
          </p>
        </div>
        <Button href="/matches/create">Create a Match</Button>
      </div>

      <div className="mt-5">
        <Suspense fallback={null}>
          <MatchFilterPanel />
        </Suspense>
      </div>

      {usage && !usage.isPro && (
        <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted">
          Free plan this month:{" "}
          <span className="text-foreground">
            {usage.joinRequestsThisMonth}/{usage.joinRequestLimit} joins
          </span>
          {" · "}
          <SmoothLink href="/pro" className="font-semibold text-lime-dim hover:underline">
            Upgrade for unlimited + priority
          </SmoothLink>
        </p>
      )}

      {grounds.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Grounds</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {grounds.slice(0, 9).map((g) => (
              <div
                key={`${g.ground_name}-${g.city}`}
                className="flex flex-col rounded-2xl border border-border bg-surface p-5"
              >
                <h3 className="font-bold">{g.ground_name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {typeof g.distance_km === "number"
                    ? `${formatDistance(g.distance_km)}${g.city ? ` · ${g.city}` : ""}`
                    : g.city ?? "City not set"}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {g.matchCount} upcoming match{g.matchCount !== 1 ? "es" : ""}
                </p>
                <div className="mt-4">
                  <NavigateToGroundButton
                    groundName={g.ground_name}
                    city={g.city}
                    address={g.address}
                    lat={g.lat}
                    lng={g.lng}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Matches</h2>
        {matches.length > 0 ? (
          <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                joinStatus={joinStatusMap.get(match.id) ?? "none"}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-3"
            icon="🏏"
            title="No matches found"
            description="Try another ground search, tap Near Me, or create a match."
            action={<Button href="/matches/create">Create a Match</Button>}
          />
        )}
      </section>
    </div>
  );
}
