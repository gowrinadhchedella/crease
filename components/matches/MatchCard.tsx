import { Button } from "@/components/ui/Button";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { formatEntryFee, formatMatchDate, formatMatchTime } from "@/lib/format";
import { labelFor, MATCH_FORMATS } from "@/lib/constants";
import type { MatchWithTeams } from "@/lib/data";
import { cn } from "@/lib/utils";

export function MatchCard({
  match,
  showJoinButton = true,
  className,
}: {
  match: MatchWithTeams;
  showJoinButton?: boolean;
  className?: string;
}) {
  const teamA = match.match_teams.find((t) => t.label === "team_a");
  const teamB = match.match_teams.find((t) => t.label === "team_b");
  const totalSlots = (teamA?.slots_total ?? 0) + (teamB?.slots_total ?? 0);
  const totalFilled = (teamA?.slots_filled ?? 0) + (teamB?.slots_filled ?? 0);
  const playersNeeded = Math.max(totalSlots - totalFilled, 0);

  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors duration-150 hover:border-lime/40",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-bold leading-snug">{match.title}</h3>
        <MatchStatusBadge status={match.status} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-muted">
        <span>📍 {match.city ?? match.ground_name}</span>
        <span>📅 {formatMatchDate(match.match_date)}</span>
        <span>⏰ {formatMatchTime(match.start_time)}</span>
        <span>🏏 {labelFor(MATCH_FORMATS, match.format)}</span>
        <span>{match.ball_type === "tennis" ? "🎾" : "🔴"} {match.ball_type === "tennis" ? "Tennis Ball" : "Leather Ball"}</span>
        <span>💰 {formatEntryFee(match.entry_fee)}</span>
      </div>

      <div className="mt-4 space-y-2">
        <TeamProgress label="Team A" filled={teamA?.slots_filled ?? 0} total={teamA?.slots_total ?? 0} />
        <TeamProgress label="Team B" filled={teamB?.slots_filled ?? 0} total={teamB?.slots_total ?? 0} />
      </div>

      <div className="mt-4">
        {playersNeeded > 0 ? (
          <span className="inline-flex items-center rounded-full bg-lime/10 px-2.5 py-1 text-xs font-semibold text-lime-dim">
            {playersNeeded} Player{playersNeeded !== 1 ? "s" : ""} Needed
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-surface-raised px-2.5 py-1 text-xs font-semibold text-muted">
            Teams Complete 🏏
          </span>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <Button href={`/matches/${match.id}`} variant="secondary" size="sm" className="flex-1">
          View Match
        </Button>
        {showJoinButton && playersNeeded > 0 && (
          <Button href={`/matches/${match.id}?join=1`} size="sm" className="flex-1">
            Request to Join
          </Button>
        )}
      </div>
    </div>
  );
}

function TeamProgress({ label, filled, total }: { label: string; filled: number; total: number }) {
  const pct = total > 0 ? Math.min((filled / total) * 100, 100) : 0;
  const full = filled >= total && total > 0;

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground/80">{label}</span>
        <span className={cn("font-semibold", full ? "text-lime-dim" : "text-muted")}>
          {filled} / {total}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
        <div
          className={cn("h-full rounded-full transition-all duration-500", full ? "bg-lime" : "bg-lime/50")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
