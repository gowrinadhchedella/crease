// Deterministic cricket scoring rules. The LLM never computes runs, extras,
// or over/wicket counts — it only extracts { event_type, bat_runs, extra_runs }
// from natural language. Everything here is plain, testable TypeScript, and
// the Postgres RPCs (record_delivery_event / project_delivery_events) do the
// authoritative team-total arithmetic on top of what this module returns.

export type DeliveryEventType =
  | "dot_ball"
  | "single"
  | "double"
  | "triple"
  | "four"
  | "six"
  | "wide"
  | "no_ball"
  | "bye"
  | "leg_bye"
  | "wicket"
  | "penalty_runs";

const FIXED_BAT_RUNS: Partial<Record<DeliveryEventType, number>> = {
  dot_ball: 0,
  single: 1,
  double: 2,
  triple: 3,
  four: 4,
  six: 6,
};

const clamp = (value: number | null | undefined, min: number, max: number) => Math.max(min, Math.min(max, value ?? 0));

/** Resolves the extracted event into the exact { runs, extras } pair the scoring engine will apply. */
export function resolveDelivery(input: {
  event_type: DeliveryEventType;
  bat_runs?: number | null;
  extra_runs?: number | null;
}): { runs: number; extras: number } {
  const batRuns = clamp(input.bat_runs, 0, 6);
  const extraRuns = clamp(input.extra_runs, 0, 6);

  if (input.event_type in FIXED_BAT_RUNS) {
    return { runs: FIXED_BAT_RUNS[input.event_type]!, extras: 0 };
  }
  if (input.event_type === "wide") {
    const runs = Math.max(1, extraRuns);
    return { runs, extras: runs };
  }
  if (input.event_type === "no_ball") {
    const penalty = 1; // a no-ball always concedes at least one penalty run
    return { runs: penalty + batRuns, extras: penalty };
  }
  if (input.event_type === "bye" || input.event_type === "leg_bye") {
    const runs = Math.max(1, extraRuns);
    return { runs, extras: runs };
  }
  if (input.event_type === "wicket") {
    return { runs: batRuns, extras: 0 };
  }
  if (input.event_type === "penalty_runs") {
    const runs = Math.max(1, extraRuns || batRuns);
    return { runs, extras: runs };
  }
  return { runs: 0, extras: 0 };
}

/** A legal delivery is one that counts toward the 6-ball over — derived from the event type alone, never from the model. */
export function isLegalDelivery(eventType: DeliveryEventType): boolean {
  return eventType !== "wide" && eventType !== "no_ball" && eventType !== "penalty_runs";
}

/** Whether the bowler is credited with the wicket, per standard cricket rules. */
export function isBowlerWicket(dismissalType: string | null | undefined): boolean {
  return dismissalType != null && ["bowled", "caught", "lbw", "stumped", "hit_wicket"].includes(dismissalType);
}

export function cannedBallReply(eventType: DeliveryEventType, runs: number): string {
  switch (eventType) {
    case "dot_ball":
      return "Dot ball.";
    case "single":
      return "Single taken.";
    case "double":
      return "Two runs.";
    case "triple":
      return "Three runs.";
    case "four":
      return "FOUR! Beautiful boundary! 🔥";
    case "six":
      return "SIX! That's gone all the way! 🚀";
    case "wide":
      return `${runs} wide${runs === 1 ? "" : "s"} recorded.`;
    case "no_ball":
      return `No-ball. ${runs} run${runs === 1 ? "" : "s"} added.`;
    case "bye":
      return `${runs} bye${runs === 1 ? "" : "s"} recorded.`;
    case "leg_bye":
      return `${runs} leg bye${runs === 1 ? "" : "s"} recorded.`;
    case "wicket":
      return "Wicket down! Who's the new batter?";
    case "penalty_runs":
      return `${runs} penalty run${runs === 1 ? "" : "s"} added.`;
    default:
      return "Recorded.";
  }
}

/** Current run rate — plain arithmetic, never asked of the model. */
export function currentRunRate(runs: number, overs: number): string {
  if (!overs) return "0.00";
  const completedOvers = Math.floor(overs);
  const ballsIntoOver = Math.round((overs - completedOvers) * 10);
  const legalBalls = completedOvers * 6 + ballsIntoOver;
  if (!legalBalls) return "0.00";
  return ((runs * 6) / legalBalls).toFixed(2);
}
