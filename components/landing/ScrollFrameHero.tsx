"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useCinematicOptional } from "@/components/cinematic/CinematicScene";

export function ScrollFrameHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const cinematic = useCinematicOptional();
  const rafScrollRef = useRef<number | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const previousScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    function applyScroll() {
      rafScrollRef.current = null;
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

    function onScroll() {
      // Coalesce scroll events to one paint per frame (critical on phones).
      if (rafScrollRef.current != null) return;
      rafScrollRef.current = requestAnimationFrame(applyScroll);
    }

    applyScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      html.style.scrollBehavior = previousScrollBehavior;
      window.removeEventListener("scroll", onScroll);
      if (rafScrollRef.current != null) cancelAnimationFrame(rafScrollRef.current);
      cinematic?.setScrollProgress(0);
    };
  }, [cinematic]);

  return (
    <section ref={wrapperRef} className="relative h-[130vh] md:h-[165vh]">
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <div
          ref={overlayRef}
          className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center sm:px-6"
        >
          <p className="animate-fade-up mb-3 text-[11px] font-semibold uppercase tracking-[0.4em] text-lime sm:mb-4 sm:text-xs">
            Crease
          </p>
          <h1 className="animate-fade-up max-w-4xl text-[2.35rem] font-black leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            No Team? No Problem.
          </h1>
          <p
            className="animate-fade-up mt-5 max-w-lg text-balance text-[15px] leading-relaxed text-muted sm:mt-6 sm:text-lg"
            style={{ animationDelay: "0.1s" }}
          >
            Find nearby cricket players, complete your team, discover matches, and get back on the pitch.
          </p>
          <div
            className="animate-fade-up mt-8 flex w-full max-w-md flex-col items-stretch gap-2.5 sm:mt-9 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-3"
            style={{ animationDelay: "0.2s" }}
          >
            <Button href="/matches" size="lg" className="w-full sm:w-auto">
              Find a Match
            </Button>
            <Button href="/players" size="lg" variant="secondary" className="w-full sm:w-auto">
              Find Players
            </Button>
            <Button href="/matches/create" size="lg" variant="outline" className="w-full sm:w-auto">
              Create a Match
            </Button>
          </div>
        </div>

        <div
          ref={scrollHintRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-medium uppercase tracking-[0.28em] text-muted"
        >
          <span className="md:hidden">Scroll</span>
          <span className="hidden md:inline">Move pointer · Scroll</span>
        </div>
      </div>
    </section>
  );
}
