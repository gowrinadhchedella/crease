import { Logo } from "@/components/layout/Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background/70 px-4 py-10 sm:px-6 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Logo variant="compact" href={null} />
        <p className="text-sm text-muted">Where Cricketers Connect.</p>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Crease. All rights reserved.</p>
      </div>
    </footer>
  );
}
