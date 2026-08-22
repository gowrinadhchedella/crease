import { MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ProBadge } from "@/components/shared/ProBadge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ConnectionButton, type ConnectionState } from "@/components/connections/ConnectionButton";
import { labelFor, PLAYER_ROLES, SKILL_LEVELS } from "@/lib/constants";
import { formatDistance } from "@/lib/geo";

export type DiscoverablePlayer = {
  id: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
  city: string | null;
  is_pro: boolean;
  role: string | null;
  skill_level: string | null;
  availability_status: string | null;
  ball_preference?: string | null;
  distance_km?: number | null;
  matches_played?: number;
  matches_created?: number;
};

export function PlayerCard({
  player,
  connectionState,
}: {
  player: DiscoverablePlayer;
  connectionState?: ConnectionState;
}) {
  const hasDistance = typeof player.distance_km === "number" && Number.isFinite(player.distance_km);

  return (
    <div className="card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar src={player.avatar_url} name={player.full_name} size="lg" className="shrink-0" />
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1 overflow-hidden">
              <h3 className="truncate font-bold tracking-tight" title={player.full_name}>
                {player.full_name}
              </h3>
              <p className="truncate text-sm text-muted" title={`@${player.username}`}>
                @{player.username}
              </p>
            </div>
            {player.is_pro && (
              <ProBadge size="xs" className="mt-0.5 shrink-0 grow-0 basis-auto whitespace-nowrap" />
            )}
          </div>
          {(player.matches_played != null || player.matches_created != null) && (
            <p className="mt-1.5 truncate text-xs text-muted">
              <span className="font-semibold tabular-nums text-foreground/85">{player.matches_played ?? 0}</span>{" "}
              joined
              {" · "}
              <span className="font-semibold tabular-nums text-lime-dim">{player.matches_created ?? 0}</span>{" "}
              created
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
        {player.role && (
          <span className="max-w-full truncate rounded-full border border-border bg-surface-raised px-2.5 py-1 font-medium text-foreground/85">
            {labelFor(PLAYER_ROLES, player.role)}
          </span>
        )}
        {player.skill_level && (
          <span className="max-w-full truncate rounded-full border border-border bg-surface-raised px-2.5 py-1 font-medium text-foreground/85">
            {labelFor(SKILL_LEVELS, player.skill_level)}
          </span>
        )}
        {hasDistance ? (
          <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full border border-lime/20 bg-lime/10 px-2.5 py-1 font-semibold text-lime-dim">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">
              {formatDistance(player.distance_km as number)}
              {player.city ? ` · ${player.city}` : ""}
            </span>
          </span>
        ) : player.city ? (
          <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full border border-border bg-surface-raised px-2.5 py-1 font-medium text-foreground/80">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">{player.city}</span>
          </span>
        ) : null}
      </div>

      {player.availability_status && (
        <div className="mt-3">
          <AvailabilityBadge status={player.availability_status as "available" | "unavailable"} />
        </div>
      )}

      <div className="mt-auto flex gap-2 pt-4">
        <Button href={`/players/${player.id}`} variant="secondary" size="sm" className="flex-1">
          View Profile
        </Button>
        {connectionState && <ConnectionButton targetUserId={player.id} initial={connectionState} />}
      </div>
    </div>
  );
}
