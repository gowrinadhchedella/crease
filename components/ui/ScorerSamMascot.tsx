"use client";

import { useState } from "react";
import Image from "next/image";

function ScorerSamFallbackSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="sam-mascot" role="img" aria-label="Scorer Sam">
      <circle cx="32" cy="32" r="31" className="sam-mascot-bg" />
      <g className="sam-mascot-body">
        <ellipse cx="32" cy="47" rx="16" ry="12" className="sam-mascot-shirt" />
        <circle cx="32" cy="30" r="13" className="sam-mascot-face" />
        <g className="sam-mascot-blink">
          <circle cx="27" cy="30" r="1.6" className="sam-mascot-eye" />
          <circle cx="37" cy="30" r="1.6" className="sam-mascot-eye" />
        </g>
        <path d="M26 35 Q32 39 38 35" className="sam-mascot-smile" fill="none" strokeLinecap="round" />
        <path d="M18 24 Q32 12 46 24 Q46 18 32 15 Q18 18 18 24 Z" className="sam-mascot-cap" />
        <path d="M18 24 Q11 25 8 23" className="sam-mascot-brim" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Scorer Sam's face — Crease's actual mascot photo, presented as a floating,
 * "alive" sticker: idle breathing/bob at rest, a wave tilt for attention.
 * Falls back to a simple drawn mascot if /umpire/scorer-sam.png is missing,
 * so the widget never breaks waiting on the asset.
 */
export function ScorerSamMascot({ size = 60, waving = false }: { size?: number; waving?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) {
    return <ScorerSamFallbackSvg size={size} />;
  }

  return (
    <div
      className={waving ? "sam-photo sam-photo-wave" : "sam-photo"}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Scorer Sam"
    >
      <Image
        src="/umpire/scorer-sam.png"
        alt=""
        aria-hidden="true"
        width={size * 2}
        height={size * 2}
        className="sam-photo-img"
        onError={() => setImageFailed(true)}
        priority
      />
    </div>
  );
}
