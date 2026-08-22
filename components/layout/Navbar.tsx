import { Logo } from "@/components/layout/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/Button";

export function Navbar({
  profile,
  unreadCount,
}: {
  profile: { full_name: string; avatar_url: string | null; is_pro: boolean } | null;
  unreadCount: number;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c1018]/85 backdrop-blur-md">
      <nav className="nav-on-photo mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <Logo variant="compact" />
          {profile && <NavLinks />}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {profile ? (
            <>
              <Button href="/matches/create" size="sm" className="hidden sm:inline-flex">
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
