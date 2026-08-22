import { cn } from "@/lib/utils";

export function ProBadge({ size = "sm", className }: { size?: "xs" | "sm" | "md"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-lime to-lime-dim font-bold uppercase tracking-wide text-lime-foreground",
        size === "xs" && "px-1.5 py-0.5 text-[9px] leading-none",
        size === "sm" && "px-2 py-0.5 text-[10px] leading-none",
        size === "md" && "px-2.5 py-1 text-xs leading-none",
        className
      )}
    >
      ★ Pro
    </span>
  );
}
