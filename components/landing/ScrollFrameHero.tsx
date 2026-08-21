"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useCinematicOptional } from "@/components/cinematic/CinematicScene";

export function ScrollFrameHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const cinematic = useCinematicOptional();

  useEffect(() => {
    const html = document.documentElement;
    const previousScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    function onScroll() {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const rect = wrapper.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      const progress = scrollableDistance > 0 ? -rect.top / scrollableDistance : 0;
      const clamped = Math.min(Math.max(progress, 0), 1);
      cinematic?.setScrollProgress(clamped);

      if (overlayRef.current) {
        const overlayOpacity = clamped < 0.18 ? 1 : Math.max(1 - (clamped - 0.18) / 0.3, 0);
        overlayRef.current.style.opacity = String(overlayOpacity);
      }
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(Math.max(1 - clamped / 0.12, 0));
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      html.style.scrollBehavior = previousScrollBehavior;
      window.removeEventListener("scroll", onScroll);
      cinematic?.setScrollProgress(0);
    };
  }, [cinematic]);

  return (
    <section ref={wrapperRef} className="relative h-[165vh]">
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <div
          ref={overlayRef}
          className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <p className="animate-fade-up mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-lime">
            Crease
          </p>
          <h1 className="animate-fade-up max-w-4xl text-4xl font-black leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            No Team? No Problem.
          </h1>
          <p
            className="animate-fade-up mt-6 max-w-xl text-balance text-base text-muted sm:text-lg"
            style={{ animationDelay: "0.1s" }}
          >
            Find nearby cricket players, complete your team, discover matches, and get back on the pitch.
          </p>
          <div
            className="animate-fade-up mt-8 flex flex-col items-center gap-3 sm:flex-row"
            style={{ animationDelay: "0.2s" }}
          >
            <Button href="/matches" size="lg">
              Find a Match
            </Button>
            <Button href="/players" size="lg" variant="secondary">
              Find Players
            </Button>
            <Button href="/matches/create" size="lg" variant="outline">
              Create a Match
            </Button>
          </div>
        </div>

        <div
          ref={scrollHintRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium uppercase tracking-widest text-muted"
        >
          Move pointer · Scroll
        </div>
      </div>
    </section>
  );
}
