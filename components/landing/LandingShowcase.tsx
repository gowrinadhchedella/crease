"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { MatchWithTeams } from "@/lib/data";

type Slide = {
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  details: string[];
};

const slides: Slide[] = [
  { eyebrow: "How Crease works", title: "Three steps to your next match", description: "From profile to pitch in minutes, without the group-chat scramble.", icon: "🏏", details: ["Create your cricket profile", "Find players or matches", "Join. Connect. Play."] },
  { eyebrow: "Why Crease", title: "Built for real cricket evenings", description: "Find players, discover grounds, and get on the pitch faster.", icon: "📍", details: ["Location-first discovery", "Fill incomplete teams", "Real grounds and profiles"] },
  { eyebrow: "Crease at a glance", title: "Everything you need between overs", description: "A simpler way to organize the game around your life.", icon: "⭐", details: ["2 teams per match", "Near Me discovery", "Pro priority from ₹100/mo"] },
  { eyebrow: "Featured matches", title: "Matches near you, right now", description: "Open slots, real grounds, and games ready to fill.", icon: "🏟️", details: ["Browse open slots", "Check real grounds", "Join the next game"] },
  { eyebrow: "Made for the crease", title: "Whether you host or hunt for a game", description: "Tools for organizers, players, and every weekend in between.", icon: "🤝", details: ["Host with confidence", "Find your next squad", "Play more often"] },
  { eyebrow: "Get on the pitch", title: "Ready to fill your team?", description: "Join Crease today. Free to start, upgrade anytime.", icon: "🏆", details: ["Create your free account", "Explore Crease Pro", "Start playing"] },
];

export function LandingShowcase({ matches }: { matches: MatchWithTeams[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="landing-showcase px-4 py-8 sm:px-6 sm:py-12" aria-label="Explore Crease">
      <div className="showcase-stage mx-auto max-w-6xl">
        <div className="showcase-track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {slides.map((slide, index) => (
            <article className="showcase-panel" aria-hidden={active !== index} inert={active !== index ? true : undefined} key={slide.title}>
              <div className="showcase-panel-inner">
                <div className="showcase-copy">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">{slide.eyebrow}</p>
                  <h2 className="mt-4 text-3xl font-black leading-[1.02] tracking-tight sm:text-5xl">{slide.title}</h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{slide.description}</p>
                  <div className="mt-7 flex flex-wrap gap-2.5">
                    {slide.details.map((detail, detailIndex) => (
                      <div className="showcase-detail" key={detail}><span className="text-lime" aria-hidden="true">0{detailIndex + 1}</span>{detail}</div>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button href={index === 3 ? "/matches" : "/sign-up"} size="lg">{index === 3 ? "Browse Matches" : index === slides.length - 1 ? "Get Started Free" : "Find Your Game"}</Button>
                    {index === slides.length - 1 && <Button href="/pro" size="lg" variant="secondary">Explore Crease Pro</Button>}
                  </div>
                </div>
                <div className="showcase-orbit" aria-hidden="true">
                  <div className="showcase-orbit-ring" />
                  <div className="showcase-icon">{slide.icon}</div>
                  <span className="showcase-number">0{index + 1}</span>
                  {index === 3 && matches.length > 0 && <span className="showcase-match-count">{matches.length} live matches</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="showcase-controls">
          <div className="showcase-dots" role="tablist" aria-label="Showcase slides">
            {slides.map((slide, index) => <button type="button" role="tab" aria-selected={active === index} aria-label={`Show ${slide.title}`} className={`showcase-dot ${active === index ? "is-active" : ""}`} key={slide.title} onClick={() => setActive(index)} />)}
          </div>
          <span className="showcase-progress">{String(active + 1).padStart(2, "0")} / 06</span>
        </div>
      </div>
    </section>
  );
}