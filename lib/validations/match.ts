import { z } from "zod";

const upiIdSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/, "Enter a valid UPI ID (e.g. name@upi)");

export const createMatchSchema = z
  .object({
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
    // IANA timezone the organizer entered the date/time in (e.g. "Asia/Kolkata"),
    // captured client-side. Falls back to UTC only if the browser somehow didn't send one.
    timezone: z.string().trim().min(1).max(64).default("UTC"),
    format: z.enum(["t20", "t10", "odi", "custom"]),
    overs: z.preprocess(
      (v) => (v === "" || v == null ? undefined : v),
      z.coerce.number().int().positive().optional()
    ),
    ballType: z.enum(["tennis", "leather"]),
    entryFee: z.coerce.number().min(0).default(0),
    upiId: z.preprocess(
      (v) => (v === "" || v == null ? undefined : String(v).trim()),
      z.string().optional()
    ),
    playersPerTeam: z.coerce.number().int().min(2).max(15),
    skillRequirement: z.enum(["beginner", "intermediate", "advanced", "professional"]).optional().or(z.literal("")),
    existingTeamACount: z.coerce.number().int().min(0).default(0),
    existingTeamBCount: z.coerce.number().int().min(0).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.entryFee > 0) {
      if (!data.upiId) {
        ctx.addIssue({
          code: "custom",
          path: ["upiId"],
          message: "UPI ID is required when there is an entry fee",
        });
        return;
      }
      const check = upiIdSchema.safeParse(data.upiId);
      if (!check.success) {
        ctx.addIssue({
          code: "custom",
          path: ["upiId"],
          message: check.error.issues[0]?.message ?? "Enter a valid UPI ID",
        });
      }
    }
  });
