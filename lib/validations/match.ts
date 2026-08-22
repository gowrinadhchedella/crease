import { z } from "zod";

export const createMatchSchema = z.object({
  title: z.string().trim().min(3, "Give your match a name").max(100),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  groundName: z.string().trim().min(2, "Enter the ground name").max(120),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  contactPhone: z.preprocess(
    (v) => (v === "" || v == null ? undefined : String(v).trim()),
    z
      .string()
      .max(20)
      .regex(/^[+0-9][0-9\s-]{7,18}$/, "Enter a valid phone number")
      .optional()
  ),
  groundImageUrl: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.string().url().optional()
  ),
  lat: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().optional()
  ),
  lng: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().optional()
  ),
  matchDate: z.string().min(1, "Pick a date"),
  startTime: z.string().min(1, "Pick a start time"),
  endTime: z.string().optional().or(z.literal("")),
  format: z.enum(["t20", "t10", "odi", "custom"]),
  overs: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().int().positive().optional()
  ),
  ballType: z.enum(["tennis", "leather"]),
  entryFee: z.coerce.number().min(0).default(0),
  playersPerTeam: z.coerce.number().int().min(2).max(15),
  skillRequirement: z.enum(["beginner", "intermediate", "advanced", "professional"]).optional().or(z.literal("")),
  existingTeamACount: z.coerce.number().int().min(0).default(0),
  existingTeamBCount: z.coerce.number().int().min(0).default(0),
});
