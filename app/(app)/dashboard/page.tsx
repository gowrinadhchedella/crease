import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AvailabilityToggle } from "@/components/profile/AvailabilityToggle";
import { MatchCard, type MatchWithDistance } from "@/components/matches/MatchCard";
import { PlayerCard, type DiscoverablePlayer } from "@/components/players/PlayerCard";
import { ProBadge } from "@/components/shared/ProBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { NavigateToGroundButton } from "@/components/location/NavigateToGroundButton";
import { StatsLeaderboards } from "@/components/stats/StatsLeaderboards";
import { getCurrentProfile, getFeaturedMatches, getConnectionsMap, connectionStateFor } from "@/lib/data";
import { getMatchJoinStatusMap } from "@/lib/pro-limits";
import { getTopBatsmen, getTopBowlers } from "@/lib/data-social";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { formatDistance } from "@/lib/geo";
import type { MatchWithTeams } from "@/lib/data";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();

  const [
    { data: myUpcomingRows },
    { count: pendingCount },
    { count: inviteCount },
    { count: connectionPending },
    { data: activeSub },
  ] = await Promise.all([
    supabase
      .from("match_participants")
      .select("matches(*, match_teams(*))")
      .eq("user_id", profile.id),
    supabase
      .from("join_requests")
      .select("*", { count: "exact", head: true })
      .eq("requester_id", profile.id)
      .eq("status", "pending"),
    supabase
      .from("match_invitations")
      .select("*", { count: "exact", head: true })
      .eq("invitee_id", profile.id)
      .eq("status", "pending"),
    supabase
      .from("connections")
      .select("*", { count: "exact", head: true })
      .eq("addressee_id", profile.id)
      .eq("status", "pending"),
    supabase
      .from("subscriptions")
      .select("current_period_end")
      .eq("user_id", profile.id)
      .eq("status", "active")
      .gt("current_period_end", new Date().toISOString())
      .maybeSingle(),
  ]);

  const myUpcoming = (myUpcomingRows ?? [])
    .map((r) => r.matches as unknown as MatchWithTeams)
    .filter((m) => m && m.status === "upcoming")
    .sort((a, b) => a.match_date.localeCompare(b.match_date));

  const nextMatch = myUpcoming[0];

  let nearbyMatches: MatchWithDistance[] = [];
  let nearbyPlayers: DiscoverablePlayer[] = [];

  if (profile.lat && profile.lng) {
    const [{ data: matches }, { data: players }] = await Promise.all([
      supabase.rpc("nearby_matches", { p_lat: profile.lat, p_lng: profile.lng, p_radius_km: 40 }),
      supabase.rpc("nearby_players", { p_lat: profile.lat, p_lng: profile.lng, p_radius_km: 40 }),
    ]);
    if (matches?.length) {
      const ids = matches.map((m) => m.id);
      const { data: teams } = await supabase.from("match_teams").select("*").in("match_id", ids);
      nearbyMatches = matches
        .filter((m) => m.status === "upcoming")
        .slice(0, 6)
        .map((m) => ({
          ...m,
          distance_km: typeof m.distance_km === "number" ? m.distance_km : null,
          match_teams: (teams ?? []).filter((t) => t.match_id === m.id),
        })) as unknown as MatchWithDistance[];
    }
    nearbyPlayers = (players ?? [])
      .filter((p) => p.id !== profile.id)
      .slice(0, 8)
      .map((p) => ({
        ...p,
        distance_km: typeof p.distance_km === "number" ? p.distance_km : null,
      })) as DiscoverablePlayer[];
  } else {
    nearbyMatches = (await getFeaturedMatches(6)).filter((m) => m.id !== nextMatch?.id);
  }

  const connections = await getConnectionsMap(profile.id);
  const joinStatusMap = await getMatchJoinStatusMap(profile.id);

  const groundMap = new Map<
    string,
    {
      ground_name: string;
      city: string | null;
      address: string | null;
      lat: number | null;
      lng: number | null;
      distance_km?: number | null;
    }
  >();
  for (const m of nearbyMatches) {
    const key = `${m.ground_name}::${m.city ?? ""}`.toLowerCase();
    if (!groundMap.has(key)) {
      groundMap.set(key, {
        ground_name: m.ground_name,
        city: m.city,
        address: m.address,
        lat: m.lat,
        lng: m.lng,
        distance_km: typeof m.distance_km === "number" ? m.distance_km : null,
      });
    }
  }
  const nearbyGrounds = Array.from(groundMap.values()).slice(0, 6);

  const [topBatsmen, topBowlers] = await Promise.all([getTopBatsmen(5), getTopBowlers(5)]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime">Dashboard</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {profile.full_name.split(" ")[0]}{" "}
            {profile.is_pro && <ProBadge className="ml-1 align-middle" />}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            {profile.city
              ? `Playing around ${profile.city}. Find players, grounds, and matches near you.`
              : "Add your location to unlock accurate nearby distances."}
          </p>
        </div>
        {profile.cricket_details && (
          <AvailabilityToggle initialStatus={profile.cricket_details.availability_status} />
        )}
      </div>

      {/* Quick actions fill the top of the dashboard */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuickAction href="/explore" title="Explore" desc="Post photos & match stories" icon="📸" />
        <QuickAction href="/stats" title="Stats" desc="Top batsmen & bowlers" icon="🏆" />
        <QuickAction href="/matches" title="Search Grounds" desc="Join matches at nearby grounds" icon="🏟" />
        <QuickAction href="/matches/create" title="Create Match" desc="Host a game and fill teams" icon="🏏" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatLink href="/my-matches" label="Pending Requests" value={pendingCount ?? 0} />
        <StatLink href="/my-matches" label="Match Invitations" value={inviteCount ?? 0} />
        <StatLink href="/connections" label="Connection Requests" value={connectionPending ?? 0} />
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Crease Pro</p>
          <p className="mt-1.5 text-lg font-bold tracking-tight">
            {activeSub ? (
              <span className="text-lime-dim">Active</span>
            ) : (
              <SmoothLink href="/pro" className="text-sm font-semibold text-lime-dim hover:underline">
                Upgrade →
              </SmoothLink>
            )}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Your Next Match</h2>
        {nextMatch ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <MatchCard match={nextMatch} showJoinButton={false} />
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-bold">Get to the ground</h3>
              <p className="mt-1 text-sm text-muted">
                {nextMatch.ground_name}
                {nextMatch.city ? ` · ${nextMatch.city}` : ""}
              </p>
              <div className="mt-4">
                <NavigateToGroundButton
                  groundName={nextMatch.ground_name}
                  city={nextMatch.city}
                  address={nextMatch.address}
                  lat={nextMatch.lat}
                  lng={nextMatch.lng}
                  size="md"
                  variant="primary"
                />
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            icon="🏏"
            title="No upcoming matches"
            description="Find a match to join or create your own to get on the pitch."
            action={
              <div className="flex flex-wrap gap-2">
                <Button href="/matches">Find Matches</Button>
                <Button href="/matches/create" variant="secondary">
                  Create Match
                </Button>
              </div>
            }
          />
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Nearby Grounds</h2>
          <SmoothLink href="/matches" className="text-sm text-lime-dim hover:underline">
            Search grounds
          </SmoothLink>
        </div>
        {nearbyGrounds.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyGrounds.map((g) => (
              <div
                key={`${g.ground_name}-${g.city}`}
                className="card-lift flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <h3 className="font-bold">{g.ground_name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {typeof g.distance_km === "number"
                    ? `${formatDistance(g.distance_km)}${g.city ? ` · ${g.city}` : ""}`
                    : g.city ?? "Nearby ground"}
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
        ) : (
          <EmptyState
            className="mt-3"
            icon="🏟"
            title="No grounds yet"
            description={
              profile.lat
                ? "No nearby matches with grounds found. Create one or expand your search."
                : "Detect your location in profile settings to see grounds near you."
            }
            action={
              <Button href={profile.lat ? "/matches/create" : "/profile/edit"}>
                {profile.lat ? "Create Match" : "Detect Location"}
              </Button>
            }
          />
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Nearby Matches</h2>
          <SmoothLink href="/matches" className="text-sm text-lime-dim hover:underline">
            View all
          </SmoothLink>
        </div>
        {nearbyMatches.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                joinStatus={joinStatusMap.get(m.id) ?? "none"}
              />
            ))}
          </div>
        ) : (
          <EmptyState className="mt-3" icon="📍" title="No nearby matches yet" />
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Nearby Players</h2>
          <SmoothLink href="/players" className="text-sm text-lime-dim hover:underline">
            Search & connect
          </SmoothLink>
        </div>
        {nearbyPlayers.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {nearbyPlayers.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                connectionState={connectionStateFor(profile.id, p.id, connections.get(p.id))}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-3"
            icon="🧑‍🤝‍🧑"
            title="No nearby players found"
            description="Add your location to your profile, then use Near Me on Find Players."
            action={<Button href="/profile/edit">Update Profile</Button>}
          />
        )}
      </section>

      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Community stats</h2>
            <p className="mt-1 text-sm text-muted">Top performers from live scorecards</p>
          </div>
          <Button href="/stats" variant="secondary" size="sm">
            Full leaderboard
          </Button>
        </div>
        <StatsLeaderboards batsmen={topBatsmen} bowlers={topBowlers} />
      </section>
    </div>
  );
}

function QuickAction({
  href,
  title,
  desc,
  icon,
}: {
  href: string;
  title: string;
  desc: string;
  icon: string;
}) {
  return (
    <SmoothLink
      href={href}
      className="card-lift rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-raised text-xl">
        {icon}
      </div>
      <p className="mt-3 font-bold tracking-tight">{title}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted">{desc}</p>
    </SmoothLink>
  );
}

function StatLink({ href, label, value }: { href: string; label: string; value: number }) {
  return (
    <SmoothLink
      href={href}
      className="card-lift rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight">{value}</p>
    </SmoothLink>
  );
}
