import { SmoothLink } from "@/components/transitions/SmoothLink";

function BallMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="22" fill="currentColor" />
      <path
        d="M32 12 C 26 20, 26 44, 32 52"
        stroke="var(--lime-foreground)"
        strokeWidth="2"
        strokeDasharray="2.5 3"
        strokeLinecap="round"
      />
      <path
        d="M32 12 C 38 20, 38 44, 32 52"
        stroke="var(--lime-foreground)"
        strokeWidth="2"
        strokeDasharray="2.5 3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  variant = "full",
  href = "/",
  className = "",
}: {
  variant?: "full" | "compact" | "mark";
  href?: string | null;
  className?: string;
}) {
  const content =
    variant === "mark" ? (
      <span className={`text-lime-dim ${className}`}>
        <BallMark size={32} />
      </span>
    ) : (
      <span className={`inline-flex items-center gap-2 text-foreground ${className}`}>
        <span className="text-lime-dim">
          <BallMark size={variant === "full" ? 30 : 24} />
        </span>
        <span
          className={
            variant === "full"
              ? "text-3xl font-black tracking-tight sm:text-4xl"
              : "text-xl font-black tracking-tight"
          }
        >
          CREASE
        </span>
      </span>
    );

  if (!href) return content;

  return (
    <SmoothLink href={href} className="inline-flex items-center" aria-label="Crease home">
      {content}
    </SmoothLink>
  );
}
