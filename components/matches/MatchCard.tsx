import { MapPin, Calendar, Clock, CircleDot, IndianRupee, Phone, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { NavigateToGroundButton } from "@/components/location/NavigateToGroundButton";
import { formatEntryFee, formatMatchDate, formatMatchTime } from "@/lib/format";
import { labelFor, MATCH_FORMATS } from "@/lib/constants";
import { formatDistance } from "@/lib/geo";
import type { MatchJoinStatus } from "@/lib/pro-limits";
import type { MatchWithTeams } from "@/lib/data";
import { cn } from "@/lib/utils";

export type MatchWithDistance = MatchWithTeams & { distance_km?: number | null };

export function MatchCard({
  match,
  showJoinButton = true,
  joinStatus = "none",
  className,
}: {
  match: MatchWithDistance;
  showJoinButton?: boolean;
  joinStatus?: MatchJoinStatus;
  className?: string;
}) {
  const teamA = match.match_teams.find((t) => t.label === "team_a");
  const teamB = match.match_teams.find((t) => t.label === "team_b");
  const totalSlots = (teamA?.slots_total ?? 0) + (teamB?.slots_total ?? 0);
  const totalFilled = (teamA?.slots_filled ?? 0) + (teamB?.slots_filled ?? 0);
  const playersNeeded = Math.max(totalSlots - totalFilled, 0);
  const hasDistance = typeof match.distance_km === "number" && Number.isFinite(match.distance_km);
  const alreadyInvolved =
    joinStatus === "pending" || joinStatus === "joined" || joinStatus === "organizer";
  const canRequestJoin = showJoinButton && playersNeeded > 0 && !alreadyInvolved;

  return (
    <div
      className={cn(
        "card-lift flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold leading-snug tracking-tight text-foreground">{match.title}</h3>
        <MatchStatusBadge status={match.status} />
      </div>

      {match.ground_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={match.ground_image_url}
          alt={match.ground_name}
          className="mt-3 h-36 w-full rounded-xl object-cover ring-1 ring-white/5"
          loading="lazy"
        />
      )}

      <div className="mt-3 space-y-2.5">
        <p className="flex items-start gap-2 text-sm font-medium text-foreground/90">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime-dim" aria-hidden />
          <span>{match.ground_name}</span>
        </p>
        {match.contact_phone && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Phone className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
            <a href={`tel:${match.contact_phone}`} className="font-medium text-lime-dim hover:underline">
              {match.contact_phone}
            </a>
          </p>
        )}
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted">
          {hasDistance ? (
            <span className="flex items-center gap-1.5 font-semibold text-lime-dim">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {formatDistance(match.distance_km as number)}
              {match.city ? ` · ${match.city}` : ""}
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {match.city ?? "Location TBD"}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {formatMatchDate(match.match_date)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {formatMatchTime(match.start_time)}
          </span>
          <span className="flex items-center gap-1.5">
            <CircleDot className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {labelFor(MATCH_FORMATS, match.format)}
          </span>
          <span className="flex items-center gap-1.5">
            <CircleDot
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                match.ball_type === "tennis" ? "text-lime-dim" : "text-red-400/80"
              )}
              aria-hidden
            />
            {match.ball_type === "tennis" ? "Tennis Ball" : "Leather Ball"}
          </span>
          <span className="flex items-center gap-1.5">
            <IndianRupee className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {formatEntryFee(match.entry_fee)}
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <TeamProgress label="Team A" filled={teamA?.slots_filled ?? 0} total={teamA?.slots_total ?? 0} />
        <TeamProgress label="Team B" filled={teamB?.slots_filled ?? 0} total={teamB?.slots_total ?? 0} />
      </div>

      <div className="mt-4">
        {joinStatus === "pending" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-semibold text-lime-dim">
            Request sent
          </span>
        ) : joinStatus === "joined" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-semibold text-lime-dim">
            You&apos;re in this match
          </span>
        ) : joinStatus === "organizer" ? (
          <span className="inline-flex items-center rounded-full bg-surface-raised px-2.5 py-1 text-xs font-semibold text-muted">
            Your match
          </span>
        ) : playersNeeded > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/25 bg-lime/10 px-2.5 py-1 text-xs font-semibold text-lime-dim">
            <Users className="h-3 w-3" aria-hidden />
            {playersNeeded} Player{playersNeeded !== 1 ? "s" : ""} Needed
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-surface-raised px-2.5 py-1 text-xs font-semibold text-muted">
            Teams Complete
          </span>
        )}
      </div>

      <div className="mt-auto space-y-2 pt-4">
        <div className="flex gap-2">
          <Button href={`/matches/${match.id}`} variant="secondary" size="sm" className="flex-1">
            View Match
          </Button>
          {canRequestJoin && (
            <Button href={`/matches/${match.id}?join=1`} size="sm" className="flex-1">
              Request to Join
            </Button>
          )}
          {joinStatus === "pending" && (
            <span className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-border bg-white/5 px-3.5 text-sm font-semibold text-muted">
              Requested
            </span>
          )}
        </div>
        <NavigateToGroundButton
          groundName={match.ground_name}
          city={match.city}
          address={match.address}
          lat={match.lat}
          lng={match.lng}
        />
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
        <span className={cn("font-semibold tabular-nums", full ? "text-lime-dim" : "text-muted")}>
          {filled} / {total}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
        <div
          className={cn("h-full rounded-full transition-all duration-500", full ? "bg-lime" : "bg-lime/55")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
