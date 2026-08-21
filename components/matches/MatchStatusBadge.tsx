import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  upcoming: "border-lime-dim/30 bg-lime/20 text-lime-dim",
  live: "border-orange-500/30 bg-orange-500/10 text-orange-700",
  completed: "border-border bg-surface-raised text-muted",
  cancelled: "border-red-500/30 bg-red-500/10 text-red-600",
};

const labels: Record<string, string> = {
  upcoming: "Upcoming",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function MatchStatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        styles[status] ?? styles.upcoming,
        className
      )}
    >
      {labels[status] ?? status}
    </span>
  );
}
