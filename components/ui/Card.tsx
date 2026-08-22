import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-[border-color,box-shadow,background-color] duration-150",
        className
      )}
      {...props}
    />
  );
}

export function CardHoverable({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "card-lift rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]",
        className
      )}
      {...props}
    />
  );
}
