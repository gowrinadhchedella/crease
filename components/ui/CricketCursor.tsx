"use client";

import { useEffect, useRef } from "react";

export function CricketCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.body.classList.add("has-cricket-cursor");

    const render = () => {
      const position = positionRef.current;
      const target = targetRef.current;
      position.x += (target.x - position.x) * 0.52;
      position.y += (target.y - position.y) * 0.52;
      cursor.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
      frameRef.current = requestAnimationFrame(render);
    };

    const onPointerMove = (event: PointerEvent) => {
      targetRef.current = { x: event.clientX, y: event.clientY };
      cursor.classList.add("is-visible");
    };

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, [role='button'], input, select, textarea")) {
        cursor.classList.add("is-interactive");
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, [role='button'], input, select, textarea")) {
        cursor.classList.remove("is-interactive");
      }
    };

    const onPointerLeave = () => cursor.classList.remove("is-visible");

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    frameRef.current = requestAnimationFrame(render);

    return () => {
      document.body.classList.remove("has-cricket-cursor");
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div ref={cursorRef} className="cricket-cursor" aria-hidden="true">
      <span className="cricket-cursor-seam" />
    </div>
  );
}