"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { basicInfoSchema, cricketDetailsSchema } from "@/lib/validations/profile";

export type ProfileActionState = { error: string | null; success?: boolean };

function firstIssue(result: { success: false; error: { issues: { message: string }[] } }) {
  return result.error.issues[0]?.message ?? "Invalid input";
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

export async function saveBasicInfo(
  _prev: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const parsed = basicInfoSchema.safeParse({
    fullName: formData.get("fullName"),
    username: formData.get("username"),
    bio: formData.get("bio"),
    age: formData.get("age"),
    city: formData.get("city"),
    lat: formData.get("lat") || undefined,
    lng: formData.get("lng") || undefined,
  });
  if (!parsed.success) return { error: firstIssue(parsed) };

  const { supabase, user } = await requireUser();
  const { fullName, username, bio, age, city, lat, lng } = parsed.data;

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      username,
      bio: bio || null,
      age: age ?? null,
      city: city || null,
      lat: lat ?? null,
      lng: lng ?? null,
    })
    .eq("id", user.id);

  if (error) return { error: error.message.includes("duplicate") ? "That username is taken" : error.message };

  revalidatePath("/", "layout");
  return { error: null, success: true };
}

export async function saveCricketDetails(
  _prev: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const parsed = cricketDetailsSchema.safeParse({
    role: formData.get("role"),
    battingStyle: formData.get("battingStyle"),
    bowlingStyle: formData.get("bowlingStyle") || "none",
    skillLevel: formData.get("skillLevel"),
    ballPreference: formData.get("ballPreference") || "both",
    preferredDays: formData.getAll("preferredDays"),
    preferredTime: formData.get("preferredTime") || undefined,
    availabilityStatus: formData.get("availabilityStatus") || "available",
    maxTravelKm: formData.get("maxTravelKm") || 10,
  });
  if (!parsed.success) return { error: firstIssue(parsed) };

  const { supabase, user } = await requireUser();
  const d = parsed.data;

  const { error } = await supabase.from("cricket_details").upsert({
    user_id: user.id,
    role: d.role,
    batting_style: d.battingStyle,
    bowling_style: d.bowlingStyle,
    skill_level: d.skillLevel,
    ball_preference: d.ballPreference,
    preferred_days: d.preferredDays,
    preferred_time: d.preferredTime ?? null,
    availability_status: d.availabilityStatus,
    max_travel_km: d.maxTravelKm,
  });

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { error: null, success: true };
}

export async function completeOnboarding() {
  const { supabase, user } = await requireUser();
  await supabase.from("profiles").update({ onboarding_completed: true }).eq("id", user.id);
  redirect("/dashboard");
}

export async function toggleAvailability(status: "available" | "unavailable") {
  const { supabase, user } = await requireUser();
  await supabase.from("cricket_details").update({ availability_status: status }).eq("user_id", user.id);
  revalidatePath("/", "layout");
}

export async function uploadAvatar(formData: FormData): Promise<{ error: string | null; url?: string }> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { error: "No file selected" };
  if (!file.type.startsWith("image/")) return { error: "Please upload an image" };
  if (file.size > 5 * 1024 * 1024) return { error: "Image must be under 5MB" };

  const { supabase, user } = await requireUser();

  try {
    const { uploadImageToCloudinary, isCloudinaryConfigured } = await import("@/lib/cloudinary");

    let avatarUrl: string;

    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageToCloudinary(file, {
        folder: "avatars",
        publicId: user.id,
        overwrite: true,
      });
      avatarUrl = uploaded.url;
    } else {
      // Fallback to Supabase storage if Cloudinary env is missing (local/dev).
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, cacheControl: "0" });
      if (uploadError) return { error: uploadError.message };
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);
      avatarUrl = `${publicUrl}?v=${Date.now()}`;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", user.id);

    if (updateError) return { error: updateError.message };

    revalidatePath("/", "layout");
    revalidatePath("/profile");
    revalidatePath("/profile/edit");
    return { error: null, url: avatarUrl };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not upload photo" };
  }
}
