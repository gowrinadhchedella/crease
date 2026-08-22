const steps = [
  {
    number: "01",
    icon: "🏏",
    title: "Create Your Cricket Profile",
    description: "Add your role, skills, location, and availability.",
  },
  {
    number: "02",
    icon: "📍",
    title: "Find Players or Matches",
    description: "Discover nearby players or matches that match your preferences.",
  },
  {
    number: "03",
    icon: "🤝",
    title: "Join. Connect. Play.",
    description: "Fill your team and get ready for the match.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative border-y border-border/40 bg-background/85 px-4 py-20 backdrop-blur-md sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="section-enter text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">How Crease Works</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Three steps to your next match
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted sm:text-base">
            From profile to pitch in minutes — without the group-chat scramble.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-3 sm:gap-6">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className="card-lift relative rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)]"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <span className="absolute right-6 top-6 text-4xl font-black text-white/[0.08]">
                {step.number}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-lime/20 bg-lime/10 text-2xl">
                {step.icon}
              </div>
              <h3 className="mt-5 text-lg font-bold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              {i < steps.length - 1 && (
                <div className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-lime-dim/40 sm:block" aria-hidden>
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
