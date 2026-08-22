import { Children } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ProBadge } from "@/components/shared/ProBadge";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import type { LeaderboardBatter, LeaderboardBowler } from "@/lib/data-social";

export function StatsLeaderboards({
  batsmen,
  bowlers,
}: {
  batsmen: LeaderboardBatter[];
  bowlers: LeaderboardBowler[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <LeaderboardCard
        title="Top batsmen"
        subtitle="Runs across scored matches"
        accent="from-amber-500/20 via-transparent to-transparent"
        empty="No batting scores yet — finish a match scorecard to populate this board."
      >
        {batsmen.map((p, i) => (
          <li key={p.user_id} className="flex items-center gap-3 border-t border-border/60 px-4 py-3 first:border-0">
            <Rank n={i + 1} />
            <SmoothLink href={`/players/${p.user_id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar src={p.avatar_url} name={p.full_name} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-semibold">{p.full_name}</p>
                  {p.is_pro && <ProBadge size="xs" />}
                </div>
                <p className="text-xs text-muted">
                  {p.matches} matches · SR {p.strike_rate ?? "—"} · Avg {p.average ?? "—"}
                </p>
              </div>
            </SmoothLink>
            <div className="text-right">
              <p className="text-lg font-black text-lime-dim">{p.runs}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted">runs</p>
            </div>
          </li>
        ))}
      </LeaderboardCard>

      <LeaderboardCard
        title="Top bowlers"
        subtitle="Wickets with best economy"
        accent="from-sky-500/20 via-transparent to-transparent"
        empty="No bowling figures yet — add bowling rows on a live scorecard."
      >
        {bowlers.map((p, i) => (
          <li key={p.user_id} className="flex items-center gap-3 border-t border-border/60 px-4 py-3 first:border-0">
            <Rank n={i + 1} />
            <SmoothLink href={`/players/${p.user_id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar src={p.avatar_url} name={p.full_name} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-semibold">{p.full_name}</p>
                  {p.is_pro && <ProBadge size="xs" />}
                </div>
                <p className="text-xs text-muted">
                  {p.matches} matches · Econ {p.economy ?? "—"} · Avg {p.average ?? "—"}
                </p>
              </div>
            </SmoothLink>
            <div className="text-right">
              <p className="text-lg font-black text-lime-dim">{p.wickets}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted">wkts</p>
            </div>
          </li>
        ))}
      </LeaderboardCard>
    </div>
  );
}

function LeaderboardCard({
  title,
  subtitle,
  accent,
  empty,
  children,
}: {
  title: string;
  subtitle: string;
  accent: string;
  empty: string;
  children: React.ReactNode;
}) {
  const hasKids = Children.count(children) > 0;
  return (
    <section className={`overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${accent} bg-surface`}>
      <div className="border-b border-border/70 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime">Crease stats</p>
        <h2 className="mt-1 text-xl font-black">{title}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {hasKids ? <ul>{children}</ul> : <p className="px-5 py-10 text-center text-sm text-muted">{empty}</p>}
    </section>
  );
}

function Rank({ n }: { n: number }) {
  const medal = n === 1 ? "text-lime" : n === 2 ? "text-foreground/70" : n === 3 ? "text-amber-600" : "text-muted";
  return <span className={`w-6 text-center text-sm font-black ${medal}`}>{n}</span>;
}
