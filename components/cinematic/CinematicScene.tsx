"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  APP_REST_FRAME,
  FRAME_COUNT,
  FRAME_PATH,
  STUDIO_BG,
  drawBlendedCover,
  drawCoverFrame,
  preloadHeroFrames,
  restFrameForPath,
} from "@/lib/hero-frames";

type CinematicApi = {
  setScrollProgress: (progress: number) => void;
  dolly: (toFrame: number, durationMs?: number) => Promise<void>;
  getFrame: () => number;
};

const CinematicContext = createContext<CinematicApi | null>(null);

export function useCinematic() {
  const ctx = useContext(CinematicContext);
  if (!ctx) throw new Error("useCinematic must be used within CinematicScene");
  return ctx;
}

export function useCinematicOptional() {
  return useContext(CinematicContext);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CinematicScene({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef<number | null>(null);
  const readyRef = useRef(false);
  const reducedRef = useRef(false);
  const runningRef = useRef(false);
  const dirtyRef = useRef(true);

  const frameRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const dollyRef = useRef<{
    from: number;
    to: number;
    start: number;
    duration: number;
    resolve: () => void;
  } | null>(null);
  const onHomeRef = useRef(true);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const apiRef = useRef<CinematicApi>({
    setScrollProgress: () => {},
    dolly: () => Promise.resolve(),
    getFrame: () => frameRef.current,
  });

  const sizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
      ctxRef.current = ctx;
    }
    dirtyRef.current = true;
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    runningRef.current = false;
  }, []);

  const startLoop = useCallback(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    dirtyRef.current = true;

    const tick = (now: number) => {
      if (!runningRef.current) return;
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const onHome = onHomeRef.current;
      const dollying = !!dollyRef.current;
      let stillMoving = dollying;

      if (dollyRef.current) {
        const d = dollyRef.current;
        const t = Math.min((now - d.start) / d.duration, 1);
        const eased = t * t * (3 - 2 * t);
        frameRef.current = d.from + (d.to - d.from) * eased;
        dirtyRef.current = true;
        if (t >= 1) {
          const resolve = d.resolve;
          dollyRef.current = null;
          resolve();
        }
      } else if (onHome && !reducedRef.current) {
        const scrollFrame = scrollProgressRef.current * (FRAME_COUNT - 1);
        const target = Math.min(Math.max(scrollFrame, 0), FRAME_COUNT - 1);
        const prev = frameRef.current;
        frameRef.current += (target - frameRef.current) * 0.14;
        if (Math.abs(frameRef.current - prev) > 0.01) {
          dirtyRef.current = true;
          stillMoving = true;
        }
      } else if (!onHome) {
        const rest = APP_REST_FRAME;
        if (Math.abs(frameRef.current - rest) > 0.2) {
          frameRef.current += (rest - frameRef.current) * 0.2;
          dirtyRef.current = true;
          stillMoving = true;
        } else {
          frameRef.current = rest;
        }
      }

      if (onHome && !reducedRef.current) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        pointerRef.current.x += (pointerTargetRef.current.x - px) * 0.06;
        pointerRef.current.y += (pointerTargetRef.current.y - py) * 0.06;
        if (
          Math.abs(pointerRef.current.x - px) > 0.001 ||
          Math.abs(pointerRef.current.y - py) > 0.001
        ) {
          dirtyRef.current = true;
          stillMoving = true;
        }
      } else {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }

      if (dirtyRef.current && readyRef.current) {
        dirtyRef.current = false;
        const f = Math.min(Math.max(frameRef.current, 0), FRAME_COUNT - 1);
        const i0 = Math.floor(f);
        const imgA = imagesRef.current[i0];
        if (imgA) {
          const panX = onHome ? pointerRef.current.x * 0.2 : 0;
          const panY = onHome ? pointerRef.current.y * 0.12 : 0;
          const zoom = onHome ? 1.14 : 1.08;
          if (onHome || dollying) {
            const i1 = Math.min(i0 + 1, FRAME_COUNT - 1);
            const mix = f - i0;
            drawBlendedCover(
              ctx,
              imgA,
              imagesRef.current[i1],
              mix,
              window.innerWidth,
              window.innerHeight,
              panX,
              panY,
              zoom
            );
          } else {
            drawCoverFrame(ctx, imgA, window.innerWidth, window.innerHeight, 0, 0, zoom);
          }
        }
      }

      if (!stillMoving && !onHome && !dollyRef.current) {
        stopLoop();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop]);

  useEffect(() => {
    let cancelled = false;
    reducedRef.current = prefersReducedMotion();
    onHomeRef.current = pathname === "/";
    sizeCanvas();

    preloadHeroFrames().then((images) => {
      if (cancelled) return;
      imagesRef.current = images;
      readyRef.current = true;
      dirtyRef.current = true;
      startLoop();
    });

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      if (!onHomeRef.current) return;
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, x));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, y));
      dirtyRef.current = true;
      startLoop();
    }

    function onResize() {
      sizeCanvas();
      dirtyRef.current = true;
      startLoop();
    }

    function onVisibility() {
      if (document.hidden) stopLoop();
      else {
        dirtyRef.current = true;
        startLoop();
      }
    }

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      stopLoop();
    };
  }, [pathname, sizeCanvas, startLoop, stopLoop]);

  useEffect(() => {
    onHomeRef.current = pathname === "/";
    const rest = restFrameForPath(pathname);
    if (pathname !== "/") {
      frameRef.current = rest;
      pointerTargetRef.current = { x: 0, y: 0 };
      pointerRef.current = { x: 0, y: 0 };
    }
    dirtyRef.current = true;
    startLoop();
  }, [pathname, startLoop]);

  useEffect(() => {
    apiRef.current = {
      setScrollProgress: (progress: number) => {
        scrollProgressRef.current = Math.min(Math.max(progress, 0), 1);
        dirtyRef.current = true;
        if (onHomeRef.current) startLoop();
      },
      dolly: (toFrame: number, durationMs = 280) => {
        if (reducedRef.current) {
          frameRef.current = toFrame;
          dirtyRef.current = true;
          startLoop();
          return Promise.resolve();
        }
        return new Promise((resolve) => {
          dollyRef.current = {
            from: frameRef.current,
            to: Math.min(Math.max(toFrame, 0), FRAME_COUNT - 1),
            start: performance.now(),
            duration: durationMs,
            resolve,
          };
          dirtyRef.current = true;
          startLoop();
        });
      },
      getFrame: () => frameRef.current,
    };
  }, [startLoop]);

  const setScrollProgress = useCallback((progress: number) => {
    apiRef.current.setScrollProgress(progress);
  }, []);

  const dolly = useCallback((toFrame: number, durationMs?: number) => {
    return apiRef.current.dolly(toFrame, durationMs);
  }, []);

  const getFrame = useCallback(() => apiRef.current.getFrame(), []);

  const value = useMemo(
    () => ({ setScrollProgress, dolly, getFrame }),
    [setScrollProgress, dolly, getFrame]
  );

  const staticSrc = FRAME_PATH(restFrameForPath(pathname) + 1);

  return (
    <CinematicContext.Provider value={value}>
      <img
        src={staticSrc}
        alt=""
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-20 h-dvh w-screen object-cover"
        style={{ backgroundColor: STUDIO_BG }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 h-dvh w-screen"
        style={{ backgroundColor: "transparent" }}
      />
      {children}
    </CinematicContext.Provider>
  );
}
