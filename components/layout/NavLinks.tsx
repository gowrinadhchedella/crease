"use client";

import { usePathname } from "next/navigation";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/explore", label: "Explore" },
  { href: "/matches", label: "Find Matches" },
  { href: "/players", label: "Find Players" },
  { href: "/stats", label: "Stats" },
  { href: "/my-matches", label: "My Matches" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="hidden items-center gap-0.5 md:flex">
      {links.map((l) => {
        const active =
          pathname === l.href ||
          (l.href !== "/dashboard" && pathname.startsWith(l.href));
        return (
          <SmoothLink
            key={l.href}
            href={l.href}
            className={cn(
              "relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
              active
                ? "bg-white/10 text-lime"
                : "text-foreground/80 hover:bg-white/10 hover:text-foreground"
            )}
            aria-current={active ? "page" : undefined}
          >
            {l.label}
            {active && (
              <span
                className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-lime"
                aria-hidden
              />
            )}
          </SmoothLink>
        );
      })}
    </div>
  );
}
