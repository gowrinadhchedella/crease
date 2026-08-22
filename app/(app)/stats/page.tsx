import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { getTopBatsmen, getTopBowlers } from "@/lib/data-social";
import { StatsLeaderboards } from "@/components/stats/StatsLeaderboards";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Stats" };

export default async function StatsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const [batsmen, bowlers] = await Promise.all([getTopBatsmen(12), getTopBowlers(12)]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Leaderboards</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Crease stats</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Rankings roll up from real match scorecards — top run-scorers and wicket-takers across the community.
          </p>
        </div>
        <Button href="/explore" variant="secondary" size="sm">
          Back to Explore
        </Button>
      </div>

      <div className="mt-8">
        <StatsLeaderboards batsmen={batsmen} bowlers={bowlers} />
      </div>
    </div>
  );
}
