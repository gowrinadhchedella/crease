"use client";

import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo variant="full" href={null} />
      <p className="mt-8 text-5xl">🏏💥</p>
      <h1 className="mt-4 text-xl font-bold">Something went wrong</h1>
      <p className="mt-1.5 text-sm text-muted">An unexpected error occurred. Please try again.</p>
      <div className="mt-6 flex gap-3">
        <Button onClick={() => reset()}>Try Again</Button>
        <Button href="/" variant="secondary">
          Back to Home
        </Button>
      </div>
    </div>
  );
}
