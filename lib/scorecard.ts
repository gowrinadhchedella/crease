export const DISMISSALS = [
  { value: "not_out", label: "Not out" },
  { value: "bowled", label: "Bowled" },
  { value: "caught", label: "Caught" },
  { value: "lbw", label: "LBW" },
  { value: "run_out", label: "Run out" },
  { value: "stumped", label: "Stumped" },
  { value: "hit_wicket", label: "Hit wicket" },
  { value: "retired", label: "Retired" },
  { value: "did_not_bat", label: "DNB" },
] as const;

export type Dismissal = (typeof DISMISSALS)[number]["value"];

export type ScorePlayer = {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  teamLabel: "team_a" | "team_b";
};

export type BattingRow = {
  id?: string;
  userId: string | null;
  guestName?: string | null;
  battingOrder: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  dismissal: Dismissal;
};

export type BowlingRow = {
  id?: string;
  userId: string | null;
  guestName?: string | null;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
};

export type InningsData = {
  id: string;
  inningsNumber: 1 | 2;
  battingTeam: "team_a" | "team_b";
  runs: number;
  wickets: number;
  overs: number;
  extras: number;
  batting: BattingRow[];
  bowling: BowlingRow[];
};

export function strikeRate(runs: number, balls: number): string {
  if (!balls) return "—";
  return ((runs * 100) / balls).toFixed(1);
}

export function economy(runs: number, overs: number): string {
  if (!overs) return "—";
  return (runs / overs).toFixed(1);
}

export function dismissalLabel(value: string): string {
  return DISMISSALS.find((d) => d.value === value)?.label ?? value;
}
