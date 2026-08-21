import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AvailabilityToggle } from "@/components/profile/AvailabilityToggle";
import { MatchCard } from "@/components/matches/MatchCard";
import { PlayerCard, type DiscoverablePlayer } from "@/components/players/PlayerCard";
import { ProBadge } from "@/components/shared/ProBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { getCurrentProfile, getFeaturedMatches } from "@/lib/data";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import type { MatchWithTeams } from "@/lib/data";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();

  const [{ data: myUpcomingRows }, { count: pendingCount }, { count: inviteCount }, { data: activeSub }] =
    await Promise.all([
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

  let nearbyMatches: MatchWithTeams[] = [];
  let nearbyPlayers: DiscoverablePlayer[] = [];

  if (profile.lat && profile.lng) {
    const [{ data: matches }, { data: players }] = await Promise.all([
      supabase.rpc("nearby_matches", { p_lat: profile.lat, p_lng: profile.lng, p_radius_km: 25 }),
      supabase.rpc("nearby_players", { p_lat: profile.lat, p_lng: profile.lng, p_radius_km: 25 }),
    ]);
    if (matches?.length) {
      const ids = matches.map((m) => m.id);
      const { data: teams } = await supabase.from("match_teams").select("*").in("match_id", ids);
      nearbyMatches = matches
        .filter((m) => m.status === "upcoming")
        .slice(0, 3)
        .map((m) => ({ ...m, match_teams: (teams ?? []).filter((t) => t.match_id === m.id) })) as unknown as MatchWithTeams[];
    }
    nearbyPlayers = (players ?? []).filter((p) => p.id !== profile.id).slice(0, 3) as DiscoverablePlayer[];
  } else {
    nearbyMatches = (await getFeaturedMatches(3)).filter((m) => m.id !== nextMatch?.id);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {profile.full_name.split(" ")[0]} 👋 {profile.is_pro && <ProBadge className="ml-1 align-middle" />}
          </h1>
          <p className="mt-1 text-sm text-muted">Here&apos;s what&apos;s happening around you.</p>
        </div>
        {profile.cricket_details && <AvailabilityToggle initialStatus={profile.cricket_details.availability_status} />}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatLink href="/my-matches" label="Pending Requests" value={pendingCount ?? 0} />
        <StatLink href="/my-matches" label="Match Invitations" value={inviteCount ?? 0} />
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Crease Pro</p>
          <p className="mt-1 text-lg font-bold">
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
          <div className="max-w-md">
            <MatchCard match={nextMatch} showJoinButton={false} />
          </div>
        ) : (
          <EmptyState
            icon="🏏"
            title="No upcoming matches"
            description="Find a match to join or create your own to get on the pitch."
            action={
              <div className="flex gap-2">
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
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Nearby Matches</h2>
          <SmoothLink href="/matches" className="text-sm text-lime-dim hover:underline">
            View all
          </SmoothLink>
        </div>
        {nearbyMatches.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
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
            View all
          </SmoothLink>
        </div>
        {nearbyPlayers.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyPlayers.map((p) => (
              <PlayerCard key={p.id} player={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-3"
            icon="🧑‍🤝‍🧑"
            title="No nearby players found"
            description="Add your location to your profile to discover players near you."
            action={<Button href="/profile/edit">Update Profile</Button>}
          />
        )}
      </section>
    </div>
  );
}

function StatLink({ href, label, value }: { href: string; label: string; value: number }) {
  return (
    <SmoothLink href={href} className="rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-lime/40">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </SmoothLink>
  );
}
