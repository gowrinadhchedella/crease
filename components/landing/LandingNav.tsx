import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";

export function LandingNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent text-foreground">
      <nav className="nav-on-photo mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo variant="compact" />
        <div className="flex items-center gap-2">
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
        </div>
      </nav>
    </header>
  );
}
