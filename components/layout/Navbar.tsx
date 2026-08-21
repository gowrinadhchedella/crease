import { SmoothLink } from "@/components/transitions/SmoothLink";
import { Logo } from "@/components/layout/Logo";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/Button";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/matches", label: "Find Matches" },
  { href: "/players", label: "Find Players" },
  { href: "/my-matches", label: "My Matches" },
  { href: "/connections", label: "Connections" },
];

export function Navbar({
  profile,
  unreadCount,
}: {
  profile: { full_name: string; avatar_url: string | null; is_pro: boolean } | null;
  unreadCount: number;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c1018]/80">
      <nav className="nav-on-photo mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo variant="compact" />
          {profile && (
            <div className="hidden items-center gap-1 md:flex">
              {links.map((l) => (
                <SmoothLink
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-white/10 hover:text-foreground"
                >
                  {l.label}
                </SmoothLink>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {profile ? (
            <>
              <Button href="/matches/create" size="sm" variant="secondary" className="hidden sm:inline-flex">
                Create Match
              </Button>
              <NotificationBell unreadCount={unreadCount} />
              <UserMenu
                name={profile.full_name}
                avatarUrl={profile.avatar_url}
                isPro={profile.is_pro}
              />
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Log In
              </Button>
              <Button href="/sign-up" size="sm">
                Sign Up
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
