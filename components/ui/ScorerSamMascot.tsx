export function ScorerSamMascot({ size = 60, waving = false }: { size?: number; waving?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="sam-mascot"
      role="img"
      aria-label="Scorer Sam"
    >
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
      <g className={waving ? "sam-mascot-arm sam-mascot-arm-wave" : "sam-mascot-arm"}>
        <ellipse cx="47" cy="26" rx="4" ry="9" className="sam-mascot-shirt" />
      </g>
    </svg>
  );
}
