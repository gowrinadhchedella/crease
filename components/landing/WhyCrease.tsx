import { Button } from "@/components/ui/Button";

const features = [
  {
    icon: "📍",
    title: "Location-first discovery",
    description: "See players and grounds near you with exact distance — then tap Navigate for directions.",
  },
  {
    icon: "🤝",
    title: "Fill incomplete teams",
    description: "Create a match, open slots, and let nearby cricketers request to join in minutes.",
  },
  {
    icon: "⭐",
    title: "Crease Pro priority",
    description: "Unlimited joins & creates, priority in queues, and a Pro badge that stands out.",
  },
  {
    icon: "📸",
    title: "Real grounds & profiles",
    description: "Upload your photo and ground pictures so teammates know exactly where they're playing.",
  },
];

export function WhyCrease() {
  return (
    <section className="relative border-y border-border/60 bg-background/80 px-4 py-20 backdrop-blur-sm sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="section-enter max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Why Crease</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Built for real cricket evenings — not empty group chats
          </h2>
          <p className="mt-4 text-muted">
            Stop hunting for a 12th man on WhatsApp. Crease helps you find players, book grounds energy,
            and get on the pitch faster.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="card-lift rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface-raised text-xl">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-bold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/sign-up" size="lg">
            Get Started Free
          </Button>
          <Button href="/pro" size="lg" variant="secondary">
            See Crease Pro
          </Button>
        </div>
      </div>
    </section>
  );
}
