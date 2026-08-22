import { MatchCard } from "@/components/matches/MatchCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import type { MatchWithTeams } from "@/lib/data";

export function FeaturedMatches({ matches }: { matches: MatchWithTeams[] }) {
  return (
    <section className="relative border-y border-border/40 bg-background/80 px-4 py-20 backdrop-blur-sm sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="section-enter">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Featured Matches</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Matches near you, right now
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted">
              Open slots, real grounds, and games ready to fill.
            </p>
          </div>
          <Button href="/matches" variant="secondary">
            View All Matches
          </Button>
        </div>

        {matches.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} showJoinButton={false} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-10"
            icon="🏏"
            title="No matches yet"
            description="Be the first to create a match and fill your team."
            action={<Button href="/matches/create">Create a Match</Button>}
          />
        )}
      </div>
    </section>
  );
}
