"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";

export function AvatarUploader({
  name,
  initialUrl,
}: {
  name: string;
  initialUrl?: string | null;
}) {
  const [url, setUrl] = useState(initialUrl ?? null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const router = useRouter();

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);

      const res = await fetch("/api/upload-avatar", {
        method: "POST",
        body: fd,
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string };

      if (!res.ok || data.error) {
        toast.push(data.error || `Upload failed (${res.status})`, "error");
        return;
      }

      if (data.url) {
        setUrl(data.url);
        toast.push("Profile photo updated", "success");
        router.refresh();
      }
    } catch {
      toast.push("Upload failed — check your connection and try again", "error");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative rounded-full transition-opacity hover:opacity-80 disabled:opacity-50"
        disabled={loading}
        aria-label="Choose profile photo"
      >
        <Avatar src={url} name={name} size="xl" key={url ?? "empty"} />
        <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-lime text-lime-foreground shadow">
          {loading ? "…" : "＋"}
        </span>
      </button>
      <div className="text-sm text-muted">
        <p className="font-medium text-foreground">Profile photo</p>
        <p>{loading ? "Uploading to Cloudinary…" : "JPG, PNG, or WebP. Max 5MB. Tap to choose."}</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
