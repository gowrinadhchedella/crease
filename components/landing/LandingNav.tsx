import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { UserMenu } from "@/components/layout/UserMenu";

export function LandingNav({
  profile,
}: {
  profile: { full_name: string; avatar_url: string | null; is_pro: boolean } | null;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0c1018]/55 text-foreground backdrop-blur-md">
      <nav className="nav-on-photo mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo variant="compact" />
        <div className="flex items-center gap-2">
          {profile ? (
            <UserMenu
              name={profile.full_name}
              avatarUrl={profile.avatar_url}
              isPro={profile.is_pro}
            />
          ) : (
            <>
              <Button
                href="/login"
                variant="ghost"
                size="sm"
                className="text-foreground hover:bg-white/10"
              >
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
