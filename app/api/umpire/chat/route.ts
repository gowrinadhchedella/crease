import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { setMatchStatus } from "@/lib/actions/scorecard";
import { getMatchContext, type RosterPlayer } from "@/lib/umpire/context";
import { buildSystemPrompt } from "@/lib/umpire/prompt";
import { geminiOutputSchema, geminiResponseSchema } from "@/lib/umpire/schema";
import { cannedBallReply, currentRunRate, resolveDelivery } from "@/lib/umpire/scoringEngine";

type ChatTurn = { role: "user" | "assistant"; text: string };

function resolvePlayer(roster: RosterPlayer[], name: string): RosterPlayer | null {
  const needle = name.trim().toLowerCase();
  const exact = roster.find((p) => p.name.toLowerCase() === needle);
  if (exact) return exact;
  const matches = roster.filter((p) => p.name.toLowerCase().includes(needle));
  return matches.length === 1 ? matches[0] : null;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Scorer Sam needs a GEMINI_API_KEY configured on the server to understand commands. Ask the site owner to add one — see .env.example." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const matchId = typeof body?.matchId === "string" && body.matchId ? body.matchId : null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const history: ChatTurn[] = Array.isArray(body?.history)
    ? body.history
        .filter((t: unknown): t is ChatTurn => !!t && typeof (t as ChatTurn).text === "string" && ((t as ChatTurn).role === "user" || (t as ChatTurn).role === "assistant"))
        .slice(-8)
    : [];
  const strikerId = typeof body?.strikerId === "string" && body.strikerId ? body.strikerId : null;
  const nonStrikerId = typeof body?.nonStrikerId === "string" && body.nonStrikerId ? body.nonStrikerId : null;
  const bowlerId = typeof body?.bowlerId === "string" && body.bowlerId ? body.bowlerId : null;

  if (!message) {
    return NextResponse.json({ error: "Say something for Scorer Sam to respond to." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "Sign in to talk with Scorer Sam." }, { status: 401 });
  }

  const context = matchId ? await getMatchContext(supabase, matchId) : null;
  const playerName = (id: string | null) => (id && context ? context.roster.find((p) => p.id === id)?.name ?? null : null);
  const systemInstruction = buildSystemPrompt(context, playerName(strikerId), playerName(nonStrikerId), playerName(bowlerId));

  // --- 1. Gemini: natural language -> structured intent only. No arithmetic happens here. ---
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  let raw: string;
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        ...history.map((turn) => ({ role: turn.role === "assistant" ? "model" : "user", parts: [{ text: turn.text }] })),
        { role: "user", parts: [{ text: message }] },
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: geminiResponseSchema,
        temperature: 0.2,
        maxOutputTokens: 300,
      },
    });
    raw = response.text ?? "";
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? `Scorer Sam hit an error talking to Gemini: ${error.message}` : "Scorer Sam hit an unexpected error." },
      { status: 502 }
    );
  }

  const parsedJson = geminiOutputSchema.safeParse(JSON.parse(raw || "{}"));
  if (!parsedJson.success) {
    return NextResponse.json({ reply: "I didn't quite catch that — try something like 'four' or 'wicket'.", refresh: false, playerUpdates: {} });
  }
  const output = parsedJson.data;

  // --- 2. Deterministic execution. Everything below is plain application code. ---
  let refresh = false;
  const playerUpdates: { strikerId?: string; nonStrikerId?: string; bowlerId?: string } = {};
  let reply = output.reply || "Got it.";

  try {
    if (output.intent === "record_ball") {
      if (!matchId) throw new Error("No match is open.");
      if (context?.status !== "live") throw new Error("The match is not live yet.");
      if (!output.event_type) throw new Error("I could not identify a scoring action.");
      if (!strikerId || !nonStrikerId || !bowlerId) throw new Error("Striker, non-striker, and bowler must be selected first.");

      // A wicket needs a dismissal type or player before it can be recorded (DB constraint) —
      // ask for it instead of guessing.
      if (output.event_type === "wicket" && !output.dismissal_type && !output.dismissed_player_name) {
        reply = "Wicket down! What type of wicket?";
      } else {
        if (output.is_correction) {
          await supabase.rpc("undo_last_delivery_event" as never, { p_match_id: matchId } as never);
        }
        const { runs, extras } = resolveDelivery({ event_type: output.event_type, bat_runs: output.bat_runs, extra_runs: output.extra_runs });
        const { error } = await supabase.rpc("record_delivery_event" as never, {
          p_match_id: matchId,
          p_event_type: output.event_type,
          p_runs: runs,
          p_extras: extras,
          p_dismissal_type: output.dismissal_type ?? null,
          p_dismissed_player: output.dismissed_player_name ?? null,
          p_striker_id: strikerId,
          p_non_striker_id: nonStrikerId,
          p_bowler_id: bowlerId,
        } as never);
        if (error) throw new Error(error.message);
        refresh = true;
        reply = cannedBallReply(output.event_type, runs);
      }
    } else if (output.intent === "undo") {
      if (!matchId) throw new Error("No match is open.");
      const { error } = await supabase.rpc("undo_last_delivery_event" as never, { p_match_id: matchId } as never);
      if (error) throw new Error(error.message);
      refresh = true;
      reply = "Last ball undone.";
    } else if (output.intent === "set_players") {
      if (!context) throw new Error("No roster available.");
      const updates: string[] = [];
      if (output.striker_name) {
        const player = resolvePlayer(context.roster, output.striker_name);
        if (!player) throw new Error(`Could not find a unique player matching "${output.striker_name}".`);
        playerUpdates.strikerId = player.id;
        updates.push(`striker set to ${player.name}`);
      }
      if (output.non_striker_name) {
        const player = resolvePlayer(context.roster, output.non_striker_name);
        if (!player) throw new Error(`Could not find a unique player matching "${output.non_striker_name}".`);
        playerUpdates.nonStrikerId = player.id;
        updates.push(`non-striker set to ${player.name}`);
      }
      if (output.bowler_name) {
        const player = resolvePlayer(context.roster, output.bowler_name);
        if (!player) throw new Error(`Could not find a unique player matching "${output.bowler_name}".`);
        playerUpdates.bowlerId = player.id;
        updates.push(`bowler set to ${player.name}`);
      }
      reply = updates.length ? updates.join(", ") + "." : "No player changes given.";
    } else if (output.intent === "start_match") {
      if (!matchId) throw new Error("No match is open.");
      await setMatchStatus(matchId, "live");
      refresh = true;
      reply = "Match is now live. Scorer Sam is ready for the first ball.";
    } else if (output.intent === "show_score") {
      reply = context?.score != null
        ? `${context.score}/${context.wickets ?? 0} in ${(context.overs ?? 0).toFixed(1)} overs. CRR ${currentRunRate(context.score, context.overs ?? 0)}.`
        : "No score yet — the match hasn't started.";
    }
    // intent === "chat": reply already set from Gemini's output.
  } catch (error) {
    reply = error instanceof Error ? error.message : "That action could not be completed.";
  }

  return NextResponse.json({ reply, refresh, playerUpdates });
}
