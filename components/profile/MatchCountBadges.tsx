export function MatchCountBadges({
  matchesPlayed,
  matchesCreated,
}: {
  matchesPlayed: number;
  matchesCreated: number;
}) {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
      <span className="rounded-full border border-border bg-surface-raised px-3 py-1 text-xs font-semibold text-foreground/90">
        {matchesPlayed} joined
      </span>
      <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime-dim">
        {matchesCreated} created
      </span>
    </div>
  );
}
