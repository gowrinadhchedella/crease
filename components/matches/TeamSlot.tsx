import { Avatar } from "@/components/ui/Avatar";
import { SmoothLink } from "@/components/transitions/SmoothLink";

export function TeamSlot({
  variant,
  name,
  avatarUrl,
  userId,
  onRemove,
}: {
  variant: "filled" | "phantom" | "empty";
  name?: string;
  avatarUrl?: string | null;
  userId?: string;
  onRemove?: () => void;
}) {
  if (variant === "empty") {
    return (
      <div className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-muted">
        <span className="text-lg">+</span>
      </div>
    );
  }

  if (variant === "phantom") {
    return (
      <div className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-border bg-surface-raised text-muted">
        <span className="text-lg">👤</span>
        <span className="text-[10px]">Reserved</span>
      </div>
    );
  }

  const content = (
    <div className="group relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-lime/30 bg-lime/5 p-2 text-center transition-colors hover:border-lime/60">
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          className="absolute right-1 top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-surface-raised text-xs text-muted opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
          aria-label={`Remove ${name}`}
        >
          ✕
        </button>
      )}
      <Avatar src={avatarUrl} name={name ?? "?"} size="sm" />
      <span className="w-full truncate text-[11px] font-medium text-foreground/90">
        {name?.split(" ")[0]}
      </span>
    </div>
  );

  return userId ? <SmoothLink href={`/players/${userId}`}>{content}</SmoothLink> : content;
}
