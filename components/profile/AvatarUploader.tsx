"use client";

import { useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { uploadAvatar } from "@/lib/actions/profile";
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

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const fd = new FormData();
    fd.set("file", file);
    const result = await uploadAvatar(fd);
    setLoading(false);

    if (result.error) {
      toast.push(result.error, "error");
      return;
    }
    if (result.url) setUrl(result.url);
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative rounded-full transition-opacity hover:opacity-80 disabled:opacity-50"
        disabled={loading}
      >
        <Avatar src={url} name={name} size="xl" />
        <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-lime text-lime-foreground shadow">
          {loading ? "…" : "＋"}
        </span>
      </button>
      <div className="text-sm text-muted">
        <p className="font-medium text-foreground">Profile photo</p>
        <p>JPG, PNG, or WebP. Max 5MB.</p>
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
