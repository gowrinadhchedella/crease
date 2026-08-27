import { Type } from "@google/genai";
import { z } from "zod";

const eventTypeEnum = ["dot_ball", "single", "double", "triple", "four", "six", "wide", "no_ball", "bye", "leg_bye", "wicket", "penalty_runs"] as const;
const dismissalTypeEnum = ["bowled", "caught", "lbw", "run_out", "stumped", "hit_wicket"] as const;
const intentEnum = ["record_ball", "undo", "set_players", "start_match", "show_score", "chat"] as const;

/** Gemini structured-output schema (responseSchema) — constrains the model to emit exactly this shape. */
export const geminiResponseSchema = {
  type: Type.OBJECT,
  properties: {
    intent: { type: Type.STRING, enum: [...intentEnum], description: "What the user wants to do." },
    event_type: { type: Type.STRING, enum: [...eventTypeEnum], nullable: true, description: "Required when intent is record_ball." },
    bat_runs: { type: Type.INTEGER, nullable: true, description: "Runs scored off the bat, or runs completed before a run out." },
    extra_runs: { type: Type.INTEGER, nullable: true, description: "Runs that count as extras: the wide/no-ball penalty, or bye/leg-bye runs." },
    dismissal_type: { type: Type.STRING, enum: [...dismissalTypeEnum], nullable: true },
    dismissed_player_name: { type: Type.STRING, nullable: true },
    is_correction: {
      type: Type.BOOLEAN,
      nullable: true,
      description: "True only when this message corrects the immediately preceding ball (e.g. 'that was two, not one'). The app undoes the last ball before applying this one.",
    },
    striker_name: { type: Type.STRING, nullable: true },
    non_striker_name: { type: Type.STRING, nullable: true },
    bowler_name: { type: Type.STRING, nullable: true },
    reply: { type: Type.STRING, description: "A short, one-sentence reply. Only shown to the user when intent is chat/show_score, or as a clarifying question." },
  },
  required: ["intent", "reply"],
} as const;

export const geminiOutputSchema = z.object({
  intent: z.enum(intentEnum),
  event_type: z.enum(eventTypeEnum).nullable().optional(),
  bat_runs: z.number().int().min(0).max(7).nullable().optional(),
  extra_runs: z.number().int().min(0).max(7).nullable().optional(),
  dismissal_type: z.enum(dismissalTypeEnum).nullable().optional(),
  dismissed_player_name: z.string().trim().min(1).max(120).nullable().optional(),
  is_correction: z.boolean().nullable().optional(),
  striker_name: z.string().trim().min(1).max(120).nullable().optional(),
  non_striker_name: z.string().trim().min(1).max(120).nullable().optional(),
  bowler_name: z.string().trim().min(1).max(120).nullable().optional(),
  reply: z.string(),
});

export type GeminiOutput = z.infer<typeof geminiOutputSchema>;
