import { z } from "zod";

export const basicInfoSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "At least 3 characters")
    .max(32, "Username must be 32 characters or fewer")
    .regex(/^[a-z0-9_]+$/, "Lowercase letters, numbers, and underscores only"),
  bio: z.string().trim().max(280, "Keep it under 280 characters").optional().or(z.literal("")),
  age: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : val),
    z.coerce.number().int().min(5).max(100).optional()
  ),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  lat: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : val),
    z.coerce.number().optional()
  ),
  lng: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : val),
    z.coerce.number().optional()
  ),
});

export const cricketDetailsSchema = z.object({
  role: z.enum(["batsman", "bowler", "all_rounder", "wicket_keeper"]),
  battingStyle: z.enum(["right_handed", "left_handed"]),
  bowlingStyle: z.enum(["fast", "medium", "spin", "other", "none"]),
  skillLevel: z.enum(["beginner", "intermediate", "advanced", "professional"]),
  ballPreference: z.enum(["tennis", "leather", "both"]),
  preferredDays: z.array(z.string()).default([]),
  preferredTime: z.enum(["morning", "afternoon", "evening", "night"]).optional(),
  availabilityStatus: z.enum(["available", "unavailable"]).default("available"),
  maxTravelKm: z.coerce.number().int().positive().default(10),
});
