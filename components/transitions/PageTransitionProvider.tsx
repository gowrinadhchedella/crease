"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { restFrameForPath } from "@/lib/hero-frames";
import { useCinematic } from "@/components/cinematic/CinematicScene";

type TransitionContextValue = {
  isTransitioning: boolean;
  playTransition: (onComplete: () => void, destPath?: string) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used within PageTransitionProvider");
  return ctx;
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const { dolly } = useCinematic();
  const stateRef = useRef<"idle" | "playing">("idle");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);

  const playTransition = useCallback(
    (onComplete: () => void, destPath = "/") => {
      if (stateRef.current !== "idle") {
        onComplete();
        return;
      }

      stateRef.current = "playing";
      setBusy(true);
      setFlash(true);

      const destFrame = restFrameForPath(destPath.split("#")[0] || "/");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Navigate immediately — premium sites never wait on animation to route.
      onComplete();
      window.scrollTo({ top: 0, behavior: "auto" });

      if (!reduced) {
        void dolly(destFrame, 240);
      }

      window.setTimeout(() => setFlash(false), reduced ? 20 : 160);
      window.setTimeout(() => {
        stateRef.current = "idle";
        setBusy(false);
      }, reduced ? 40 : 220);
    },
    [dolly]
  );

  return (
    <TransitionContext.Provider value={{ isTransitioning: busy, playTransition }}>
      <div className="relative z-0 min-h-full">{children}</div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[90] transition-opacity duration-150 ease-out"
        style={{
          opacity: flash ? 1 : 0,
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(232,197,107,0.14), transparent 50%), rgba(8, 10, 16, 0.28)",
        }}
      />
    </TransitionContext.Provider>
  );
}
