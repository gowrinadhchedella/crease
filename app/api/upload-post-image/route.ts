import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isCloudinaryConfigured, uploadImageToCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { error: "Cloudinary is not configured on the server" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file selected" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Please upload an image" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
    }

    const uploaded = await uploadImageToCloudinary(file, {
      folder: "posts",
      publicId: `${user.id}-${Date.now()}`,
      overwrite: false,
    });

    return NextResponse.json({ url: uploaded.url });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not upload photo";
    console.error("[upload-post-image]", message, e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
