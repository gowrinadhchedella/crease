import { cn } from "@/lib/utils";
import Image from "next/image";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

function isAllowedRemote(src: string) {
  try {
    const host = new URL(src).hostname;
    return (
      host === "res.cloudinary.com" ||
      host.endsWith(".supabase.co") ||
      host === "lh3.googleusercontent.com" ||
      host.endsWith(".googleusercontent.com") ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

export function Avatar({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string | null;
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  if (src) {
    return (
      <div className={cn("relative overflow-hidden rounded-full bg-surface-raised", sizes[size], className)}>
        {isAllowedRemote(src) ? (
          <Image src={src} alt={name} fill sizes="96px" className="object-cover" unoptimized />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={name} className="h-full w-full object-cover" />
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-surface-raised font-semibold text-lime-dim border border-border",
        sizes[size],
        className
      )}
      aria-label={name}
    >
      {initials || "?"}
    </div>
  );
}
