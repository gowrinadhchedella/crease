import { createClient } from "@/lib/supabase/server";
import type { MatchWithTeams } from "@/lib/data";
import { MatchCard } from "@/components/matches/MatchCard";
import { MatchFilterPanel } from "@/components/matches/MatchFilterPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Find Matches" };

type SearchParams = {
  format?: string;
  ball?: string;
  lat?: string;
  lng?: string;
  radius?: string;
};

export default async function FindMatchesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let matches: MatchWithTeams[] = [];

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
        match_teams: (teams ?? []).filter((t) => t.match_id === m.id),
      })) as unknown as MatchWithTeams[];
    }
  } else {
    const { data } = await supabase
      .from("matches")
      .select("*, match_teams(*)")
      .eq("status", "upcoming")
      .order("match_date", { ascending: true })
      .limit(30);
    matches = (data as MatchWithTeams[]) ?? [];
  }

  if (params.format) matches = matches.filter((m) => m.format === params.format);
  if (params.ball) matches = matches.filter((m) => m.ball_type === params.ball);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Find Matches</h1>
          <p className="mt-1 text-sm text-muted">Discover upcoming cricket matches near you.</p>
        </div>
        <Button href="/matches/create">Create a Match</Button>
      </div>

      <div className="mt-5">
        <MatchFilterPanel />
      </div>

      {matches.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          icon="🏏"
          title="No matches found"
          description="Try adjusting your filters, or be the first to create a match."
          action={<Button href="/matches/create">Create a Match</Button>}
        />
      )}
    </div>
  );
}
