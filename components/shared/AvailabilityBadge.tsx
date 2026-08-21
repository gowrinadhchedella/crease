import { cn } from "@/lib/utils";

export function AvailabilityBadge({
  status,
  className,
}: {
  status: "available" | "unavailable";
  className?: string;
}) {
  const available = status === "available";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        available
          ? "border-lime/30 bg-lime/10 text-lime-dim"
          : "border-red-500/30 bg-red-500/10 text-red-400",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          available ? "bg-lime animate-pulse-lime" : "bg-red-400"
        )}
      />
      {available ? "Available to Play" : "Currently Unavailable"}
    </span>
  );
}
