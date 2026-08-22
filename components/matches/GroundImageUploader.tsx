"use client";

import { useRef, useState } from "react";
import { uploadGroundImage } from "@/lib/actions/matches";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";

export function GroundImageUploader({
  defaultUrl,
}: {
  defaultUrl?: string | null;
}) {
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.set("file", file);
    const result = await uploadGroundImage(fd);
    setLoading(false);
    if (result.error) {
      toast.push(result.error, "error");
      return;
    }
    if (result.url) {
      setUrl(result.url);
      toast.push("Ground photo uploaded", "success");
    }
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name="groundImageUrl" value={url} />
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt="Ground preview"
          className="h-40 w-full rounded-xl border border-border object-cover"
        />
      ) : (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border bg-surface-raised text-sm text-muted">
          No ground photo yet
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
        >
          {loading ? "Uploading…" : url ? "Change ground photo" : "Upload ground photo"}
        </Button>
        {url && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")}>
            Remove
          </Button>
        )}
      </div>
      <p className="text-xs text-muted">JPG, PNG, or WebP. Max 5MB. Helps players recognize the venue.</p>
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
