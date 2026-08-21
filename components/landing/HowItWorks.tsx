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
    <section className="relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">How Crease Works</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Three steps to your next match
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className="animate-fade-up relative rounded-2xl border border-border bg-surface p-7"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <span className="absolute right-6 top-6 text-4xl font-black text-white/10">
                {step.number}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime/10 text-2xl">
                {step.icon}
              </div>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              {i < steps.length - 1 && (
                <div className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-lime-dim/40 sm:block">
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
