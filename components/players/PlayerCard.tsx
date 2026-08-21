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
  distance_km?: number | null;
};

export function PlayerCard({
  player,
  connectionState,
}: {
  player: DiscoverablePlayer;
  connectionState?: ConnectionState;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors duration-150 hover:border-lime/40">
      <div className="flex items-start gap-3">
        <Avatar src={player.avatar_url} name={player.full_name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-bold">{player.full_name}</h3>
            {player.is_pro && <ProBadge size="xs" />}
          </div>
          <p className="text-sm text-muted">@{player.username}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        {player.role && (
          <span className="rounded-full bg-surface-raised px-2 py-0.5 font-medium text-foreground/80">
            {labelFor(PLAYER_ROLES, player.role)}
          </span>
        )}
        {player.skill_level && (
          <span className="rounded-full bg-surface-raised px-2 py-0.5 font-medium text-foreground/80">
            {labelFor(SKILL_LEVELS, player.skill_level)}
          </span>
        )}
        {typeof player.distance_km === "number" && (
          <span className="rounded-full bg-surface-raised px-2 py-0.5 font-medium text-foreground/80">
            📍 {formatDistance(player.distance_km)}
          </span>
        )}
        {!player.distance_km && player.city && (
          <span className="rounded-full bg-surface-raised px-2 py-0.5 font-medium text-foreground/80">
            📍 {player.city}
          </span>
        )}
      </div>

      {player.availability_status && (
        <div className="mt-3">
          <AvailabilityBadge status={player.availability_status as "available" | "unavailable"} />
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button href={`/players/${player.id}`} variant="secondary" size="sm" className="flex-1">
          View Profile
        </Button>
        {connectionState && <ConnectionButton targetUserId={player.id} initial={connectionState} />}
      </div>
    </div>
  );
}
