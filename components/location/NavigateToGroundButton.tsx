import { googleMapsDirectionsUrl } from "@/lib/geo";
import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "h-9 px-3.5 text-sm rounded-lg",
  md: "h-11 px-5 text-sm rounded-xl",
  lg: "h-12 px-7 text-base rounded-xl",
};

const variantClasses = {
  primary:
    "bg-lime text-lime-foreground hover:bg-lime-dim shadow-[0_6px_20px_rgba(232,197,107,0.22)]",
  secondary:
    "bg-white/12 text-foreground border border-white/25 hover:bg-white/18 hover:border-lime/45 hover:text-lime",
  outline:
    "bg-transparent border border-white/35 text-foreground hover:border-lime hover:bg-white/8 hover:text-lime",
};

export function NavigateToGroundButton({
  groundName,
  city,
  address,
  lat,
  lng,
  className,
  size = "sm",
  variant = "secondary",
}: {
  groundName: string;
  city?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  className?: string;
  size?: keyof typeof sizeClasses;
  variant?: keyof typeof variantClasses;
}) {
  const label = [groundName, address, city].filter(Boolean).join(", ");
  const href = googleMapsDirectionsUrl({ lat, lng, label });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 font-semibold transition-colors duration-150",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      🧭 Navigate to Ground
    </a>
  );
}
