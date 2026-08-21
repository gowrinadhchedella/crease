import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo variant="full" href={null} />
      <p className="mt-8 text-7xl font-black text-lime-dim/20">404</p>
      <h1 className="mt-2 text-xl font-bold">Page not found</h1>
      <p className="mt-1.5 text-sm text-muted">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Button href="/" className="mt-6">
        Back to Home
      </Button>
    </div>
  );
}
