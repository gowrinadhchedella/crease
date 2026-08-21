"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SmoothLink } from "@/components/transitions/SmoothLink";

const items = [
  { href: "/dashboard", label: "Home", icon: HomeIcon },
  { href: "/my-matches", label: "Matches", icon: MatchIcon },
  { href: "/matches/create", label: "Create", icon: PlusIcon },
  { href: "/players", label: "Players", icon: PlayersIcon },
  { href: "/profile", label: "Profile", icon: ProfileIcon },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0c1018]/90 md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <SmoothLink
              key={item.href}
              href={item.href}
              prefetch
              className={cn(
                "nav-on-photo flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors active:scale-[0.96]",
                active ? "text-lime" : "text-foreground/80 hover:text-foreground"
              )}
            >
              <Icon active={active} />
              {item.label}
            </SmoothLink>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MatchIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} />
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeDasharray="1.5 2.5" />
    </svg>
  );
}

function PlusIcon({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 -translate-y-2.5 items-center justify-center rounded-full shadow-lg",
        active ? "bg-lime text-lime-foreground" : "bg-lime text-lime-foreground"
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function PlayersIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} />
      <path
        d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 8a3 3 0 1 1 0 6M21 20c0-2.7-1.8-4.9-4.2-5.7"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} />
      <path
        d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}
