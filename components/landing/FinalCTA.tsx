import { Button } from "@/components/ui/Button";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(700px circle at 50% 50%, rgba(139,30,30,0.10), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl rounded-3xl border border-border bg-surface px-6 py-16 text-center sm:px-16">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
          Ready to fill your team?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted">
          Join Crease today and connect with cricketers near you. Free to start, upgrade anytime.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/sign-up" size="lg">
            Get Started Free
          </Button>
          <Button href="/pro" size="lg" variant="secondary">
            Explore Crease Pro
          </Button>
        </div>
      </div>
    </section>
  );
}
