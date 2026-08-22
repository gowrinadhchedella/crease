import { Button } from "@/components/ui/Button";

const stats = [
  { value: "2 teams", label: "Every match uses Team A & Team B slots" },
  { value: "Near Me", label: "Sort players & grounds by live distance" },
  { value: "Pro first", label: "Priority placement in join queues" },
  { value: "₹100/mo", label: "Unlimited creates & joins with Crease Pro" },
];

export function LandingStats() {
  return (
    <section className="relative px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl rounded-3xl border border-border bg-surface px-6 py-12 shadow-[var(--shadow-card)] sm:px-12">
        <div className="section-enter text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Crease at a glance</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Everything you need between overs</h2>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center sm:text-left">
              <p className="text-2xl font-black tracking-tight text-lime-dim sm:text-3xl">{s.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button href="/matches" size="lg">
            Browse Matches
          </Button>
        </div>
      </div>
    </section>
  );
}
