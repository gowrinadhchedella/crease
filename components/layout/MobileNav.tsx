"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SmoothLink } from "@/components/transitions/SmoothLink";

const items = [
  { href: "/dashboard", label: "Home", icon: HomeIcon },
  { href: "/explore", label: "Explore", icon: ExploreIcon },
  { href: "/matches/create", label: "Create", icon: PlusIcon },
  { href: "/my-matches", label: "Matches", icon: MatchIcon },
  { href: "/profile", label: "Profile", icon: ProfileIcon },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0c1018]/92 backdrop-blur-md md:hidden">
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
              aria-current={active ? "page" : undefined}
              className={cn(
                "nav-on-photo flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors active:scale-[0.96]",
                active ? "text-lime" : "text-foreground/75 hover:text-foreground"
              )}
            >
              <Icon active={active} />
              <span className={cn(active && "text-lime")}>{item.label}</span>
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
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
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

function ExploreIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} />
      <path
        d="M10.5 10.5 16 8l-2.5 5.5L8 16l2.5-5.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MatchIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} />
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeDasharray="1.5 2.5" />
    </svg>
  );
}

function PlusIcon({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 -translate-y-1.5 items-center justify-center rounded-full shadow-[var(--shadow-lime)] ring-2 ring-[#0c1018]",
        active ? "bg-lime text-lime-foreground scale-105" : "bg-lime text-lime-foreground"
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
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
