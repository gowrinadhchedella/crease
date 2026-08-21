import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface p-5 transition-colors",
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
        "rounded-2xl border border-border bg-surface p-5 transition-colors duration-150 hover:border-lime/40",
        className
      )}
      {...props}
    />
  );
}
