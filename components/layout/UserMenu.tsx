"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ProBadge } from "@/components/shared/ProBadge";
import { signOut } from "@/app/(auth)/actions";
import { SmoothLink } from "@/components/transitions/SmoothLink";

export function UserMenu({
  name,
  avatarUrl,
  isPro,
}: {
  name: string;
  avatarUrl: string | null;
  isPro: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full transition-opacity hover:opacity-80"
        aria-label="Account menu"
      >
        <Avatar src={avatarUrl} name={name} size="sm" />
        {isPro && <ProBadge size="xs" className="hidden sm:inline-flex" />}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface-raised py-1.5 shadow-xl">
          <div className="px-3.5 py-2 text-sm font-medium text-foreground">{name}</div>
          <div className="h-px bg-border" />
          <SmoothLink
            href="/profile"
            className="block px-3.5 py-2 text-sm text-foreground/90 hover:bg-surface"
            onClick={() => setOpen(false)}
          >
            My Profile
          </SmoothLink>
          <SmoothLink
            href="/my-matches"
            className="block px-3.5 py-2 text-sm text-foreground/90 hover:bg-surface"
            onClick={() => setOpen(false)}
          >
            My Matches
          </SmoothLink>
          <SmoothLink
            href="/connections"
            className="block px-3.5 py-2 text-sm text-foreground/90 hover:bg-surface"
            onClick={() => setOpen(false)}
          >
            My Connections
          </SmoothLink>
          {isPro ? (
            <div className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-lime-dim">
              <ProBadge size="xs" />
              Crease Pro
            </div>
          ) : (
            <SmoothLink
              href="/pro"
              className="block px-3.5 py-2 text-sm text-lime-dim hover:bg-surface"
              onClick={() => setOpen(false)}
            >
              Upgrade to Crease Pro
            </SmoothLink>
          )}
          <div className="h-px bg-border" />
          <form action={signOut}>
            <button
              type="submit"
              className="block w-full px-3.5 py-2 text-left text-sm text-red-700 hover:bg-surface"
            >
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
