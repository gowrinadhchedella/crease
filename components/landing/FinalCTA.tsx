import { Button } from "@/components/ui/Button";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-t border-border/40 bg-background/85 px-4 py-20 backdrop-blur-sm sm:px-6 sm:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(700px circle at 50% 50%, rgba(232,197,107,0.08), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl rounded-3xl border border-border bg-surface px-6 py-14 text-center shadow-[var(--shadow-card)] sm:px-16 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Get on the pitch</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
          Ready to fill your team?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted">
          Join Crease today and connect with cricketers near you. Free to start, upgrade anytime.
        </p>
        <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button href="/sign-up" size="lg" className="w-full sm:w-auto">
            Get Started Free
          </Button>
          <Button href="/pro" size="lg" variant="secondary" className="w-full sm:w-auto">
            Explore Crease Pro
          </Button>
        </div>
      </div>
    </section>
  );
}
