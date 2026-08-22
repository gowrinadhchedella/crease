"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

export async function createPost(formData: FormData): Promise<{ error: string | null; id?: string }> {
  const body = String(formData.get("body") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
  const matchId = String(formData.get("matchId") ?? "").trim() || null;

  if (!body && !imageUrl) {
    return { error: "Add some text or a photo before posting" };
  }
  if (body.length > 2000) return { error: "Post is too long (max 2000 characters)" };

  const { supabase, user } = await requireUser();

  // DB requires body length >= 1; photo-only posts use a single space placeholder.
  const storedBody = body.length > 0 ? body : " ";

  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id: user.id,
      body: storedBody,
      image_url: imageUrl,
      match_id: matchId,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/explore");
  revalidatePath("/dashboard");
  return { error: null, id: data.id };
}

export async function deletePost(postId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/explore");
}

export async function uploadPostImage(
  formData: FormData
): Promise<{ error: string | null; url?: string }> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { error: "No file selected" };
  if (!file.type.startsWith("image/")) return { error: "Please upload an image" };
  if (file.size > 5 * 1024 * 1024) return { error: "Image must be under 5MB" };

  const { supabase, user } = await requireUser();

  try {
    const { uploadImageToCloudinary, isCloudinaryConfigured } = await import("@/lib/cloudinary");

    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageToCloudinary(file, {
        folder: "posts",
        publicId: `${user.id}-${Date.now()}`,
        overwrite: false,
      });
      return { error: null, url: uploaded.url };
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${Date.now()}-post.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("posts")
      .upload(path, file, { upsert: false, cacheControl: "3600" });
    if (uploadError) return { error: uploadError.message };
    const {
      data: { publicUrl },
    } = supabase.storage.from("posts").getPublicUrl(path);
    return { error: null, url: `${publicUrl}?v=${Date.now()}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not upload photo" };
  }
}
