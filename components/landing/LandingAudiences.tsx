import { Button } from "@/components/ui/Button";

const items = [
  {
    title: "For organizers",
    points: ["Create matches with ground photos", "Share your phone for easy coordination", "Accept or waitlist join requests"],
  },
  {
    title: "For players",
    points: ["Search by role, skill & Near Me", "Send connection requests", "Navigate to the ground in one tap"],
  },
  {
    title: "For every weekend",
    points: ["Free plan to start", "Pro for unlimited play", "Profiles that show you're ready"],
  },
];

export function LandingAudiences() {
  return (
    <section className="relative border-y border-border/60 bg-background/75 px-4 py-20 backdrop-blur-sm sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="section-enter text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Made for the crease</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Whether you host or hunt for a game</h2>
        </div>
        <div className="mt-10 grid gap-5 sm:mt-12 lg:grid-cols-3 lg:gap-6">
          {items.map((item) => (
            <div
              key={item.title}
              className="card-lift rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)]"
            >
              <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                {item.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span className="mt-0.5 font-semibold text-lime-dim" aria-hidden>
                      ✓
                    </span>
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button href="/sign-up">Create account</Button>
          <Button href="/login" variant="secondary">
            Log in
          </Button>
        </div>
      </div>
    </section>
  );
}
