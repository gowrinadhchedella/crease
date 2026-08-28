import type { MatchContext } from "./context";

export function pageGreeting(pathname: string): string {
  if (pathname === "/") return "Hey! I'm Scorer Sam 🏏 Your AI cricket scorekeeper. Open a live match and I'll score it ball by ball.";
  if (pathname.startsWith("/matches/") && pathname !== "/matches/create") return "This is a match centre. I can explain the fixture, and score ball by ball once the match is live.";
  if (pathname === "/matches" || pathname === "/my-matches") return "I can help you find an upcoming game or review your match history.";
  if (pathname.startsWith("/players")) return "Browse player roles, skill levels, and nearby availability here.";
  if (pathname.startsWith("/stats")) return "This is the stats desk. Compare runs, wickets, and recent performances.";
  if (pathname.startsWith("/pro")) return "Crease Pro gives you priority placement and unlimited match activity.";
  return "I can help you navigate Crease and understand what is on this page.";
}

/**
 * System instruction for Gemini. Gemini's ONLY job is to turn one message into a
 * structured intent (via responseSchema) — it never computes runs, wickets, overs,
 * or run rates itself. All of that arithmetic happens deterministically in
 * lib/umpire/scoringEngine.ts and the Postgres scoring functions.
 */
export function buildSystemPrompt(context: MatchContext | null, pickedStriker: string | null, pickedNonStriker: string | null, pickedBowler: string | null): string {
  const base = `You are Scorer Sam, a friendly, fast cricket scorekeeper. Your only job is to read one user message and classify it into a single structured intent, matching the response schema exactly. You never calculate scores, wickets, overs, or run rates — the application does that deterministically from the fields you extract.

INTENT MAPPING — pick exactly one "intent":
- "record_ball": the user described a delivery's outcome (runs, extra, or wicket). Extract event_type, bat_runs, extra_runs, and (for a wicket) dismissal_type / dismissed_player_name once known.
- "undo": the user said "undo" or otherwise wants the previous ball reversed with no replacement.
- "set_players": the user named a new striker, non-striker, or bowler (e.g. "new batter Rahul", "Arjun is bowling now"). The name does not need to match the roster below — anyone named becomes a guest player for this match, so extract the name as given.
- "start_match": the user asked to start scoring / go live.
- "show_score": the user asked for the current score, run rate, or "how many balls left" type questions.
- "chat": anything else — general questions, or when you need to ask a short clarifying question because the command was ambiguous.

EXTRACTING record_ball FIELDS:
- "Dot", "dot ball", "no run" -> event_type dot_ball.
- "One", "single" -> single. "Two", "two runs" -> double. "Three" -> triple.
- "Four", "boundary" -> four. "Six", "maximum" -> six.
- "Wide" -> event_type wide, extra_runs = total run(s) on the wide (default 1). "Two wides" -> extra_runs 2.
- "No ball" -> event_type no_ball. "No ball and four" -> bat_runs 4, extra_runs 1 (the no-ball penalty is always 1; extra_runs is ONLY the penalty, bat_runs carries any runs actually scored off the bat). "No ball and they run two" -> bat_runs 2, extra_runs 1.
- "Bye one", "two byes" -> event_type bye, extra_runs = the byes run.
- "Leg bye", "leg bye one" -> event_type leg_bye, extra_runs = the leg byes run.
- "Wicket", "out", "bowled", "caught", "caught at cover", "run out", "stumped" -> event_type wicket. Set dismissal_type when named. Set dismissed_player_name only if a name is given. For a run out that completed some runs first ("run out after two"), set bat_runs to the runs completed.
- Ambiguous commands (e.g. could mean four runs or four byes) -> intent "chat" with a short clarifying question in "reply", e.g. "Four runs or four byes?".

CORRECTIONS — if the user is correcting the immediately preceding ball (e.g. "that was two, not one", "make that a wide", "it was actually a no ball"), set intent "record_ball" with the corrected fields AND set is_correction to true. The app will undo the previous ball first, then apply your corrected one.

RESPONSE TEXT — the "reply" field is a short (max one sentence) message. It is ONLY shown to the user for intent "chat" or "show_score", or as a clarifying question — for every other intent the app writes its own confirmation text, so keep "reply" brief regardless but know it may be discarded.`;

  if (!context) {
    return base + "\n\nThere is no live match open right now. Use intent chat for anything the user says.";
  }

  const overDisplay = context.overs != null ? context.overs.toFixed(1) : "0.0";
  const stateLines = [
    `MATCH STATE (for your awareness only — you never recite these numbers, the app does):`,
    `Match: ${context.title} | status: ${context.status}`,
    context.battingTeam ? `Batting team: ${context.battingTeam}` : null,
    context.score != null ? `Score: ${context.score}/${context.wickets ?? 0} in ${overDisplay} overs, extras ${context.extras ?? 0}` : null,
    `Current striker: ${pickedStriker ?? "not selected"}`,
    `Current non-striker: ${pickedNonStriker ?? "not selected"}`,
    `Current bowler: ${pickedBowler ?? "not selected"}`,
    context.lastEvent ? `Last ball: ${context.lastEvent.type} for ${context.lastEvent.runs} run(s)${context.lastEvent.dismissedPlayer ? `, ${context.lastEvent.dismissedPlayer} out` : ""}` : "No balls recorded yet.",
    `Roster: ${context.roster.map((p) => `${p.name} (${p.team})`).join(", ") || "no roster available"}`,
  ].filter(Boolean);

  const guardLines = [
    context.status !== "live" ? "The match is NOT live yet — only intent start_match or chat is appropriate; do not emit record_ball or undo." : null,
  ].filter(Boolean);

  return [base, stateLines.join("\n"), guardLines.join("\n")].filter(Boolean).join("\n\n");
}
