import { Avatar } from "@/components/ui/Avatar";
import { ProBadge } from "@/components/shared/ProBadge";

export type WaitlistItem = {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  isPro: boolean;
  teamLabel: string;
};

export function WaitlistPanel({ entries }: { entries: WaitlistItem[] }) {
  if (entries.length === 0) return null;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-bold">Waiting List</h3>
      <p className="mt-1 text-xs text-muted">
        These players will be notified in order as slots open up.
      </p>
      <ol className="mt-3 space-y-2">
        {entries.map((entry, i) => (
          <li
            key={entry.userId + entry.teamLabel}
            className="flex items-center gap-3 rounded-xl border border-border bg-surface-raised px-3 py-2"
          >
            <span className="w-5 shrink-0 text-center text-sm font-bold text-muted">{i + 1}</span>
            <Avatar src={entry.avatarUrl} name={entry.fullName} size="sm" />
            <span className="flex-1 truncate text-sm font-medium">{entry.fullName}</span>
            {entry.isPro && <ProBadge size="xs" />}
            <span className="text-[11px] uppercase text-muted">
              {entry.teamLabel === "team_a" ? "Team A" : "Team B"}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
