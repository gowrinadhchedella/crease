import "server-only";
import { v2 as cloudinary } from "cloudinary";

function readConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const url = process.env.CLOUDINARY_URL?.trim();
  return { cloudName, apiKey, apiSecret, url };
}

export function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret, url } = readConfig();
  return Boolean(url || (cloudName && apiKey && apiSecret));
}

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const { cloudName, apiKey, apiSecret, url } = readConfig();

  if (url) {
    cloudinary.config(true);
    return;
  }

  cloudinary.config({
    cloud_name: cloudName!,
    api_key: apiKey!,
    api_secret: apiSecret!,
    secure: true,
  });
}

export type CloudinaryUploadResult = {
  url: string;
  publicId: string;
};

/**
 * Upload via stream (no base64 bloat) so serverless routes stay under body limits.
 * Avatars stay square-ish; posts/grounds keep a wider limit.
 */
export async function uploadImageToCloudinary(
  file: File,
  opts: { folder: string; publicId: string; overwrite?: boolean }
): Promise<CloudinaryUploadResult> {
  ensureConfigured();

  const bytes = Buffer.from(await file.arrayBuffer());
  const isAvatar = opts.folder === "avatars";

  const result = await new Promise<{ secure_url?: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `crease/${opts.folder}`,
        public_id: opts.publicId,
        overwrite: opts.overwrite ?? true,
        invalidate: true,
        resource_type: "image",
        format: "jpg",
        transformation: [
          isAvatar
            ? { width: 800, height: 800, crop: "fill", gravity: "face", quality: "auto" }
            : { width: 1600, height: 1600, crop: "limit", quality: "auto" },
        ],
      },
      (err, res) => {
        if (err || !res) reject(err ?? new Error("Cloudinary upload failed"));
        else resolve(res);
      }
    );
    stream.end(bytes);
  });

  if (!result.secure_url) {
    throw new Error("Cloudinary upload failed");
  }

  const url = `${result.secure_url}${result.secure_url.includes("?") ? "&" : "?"}v=${Date.now()}`;
  return { url, publicId: result.public_id };
}
