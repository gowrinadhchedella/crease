"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Textarea, Label, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { createPost } from "@/lib/actions/posts";

export function CreatePostForm({
  matchOptions = [],
}: {
  matchOptions?: { id: string; title: string }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [matchId, setMatchId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const hasText = body.trim().length > 0;
  const hasPhoto = Boolean(imageUrl);
  const canPublish = useMemo(
    () => !uploading && !pending && (hasText || hasPhoto),
    [uploading, pending, hasText, hasPhoto]
  );

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/upload-post-image", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok || data.error) {
        toast.push(data.error || `Upload failed (${res.status})`, "error");
        return;
      }
      if (data.url) {
        setImageUrl(data.url);
        toast.push("Photo ready", "success");
      }
    } catch {
      toast.push("Upload failed — try again", "error");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (!canPublish) return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("body", body.trim());
      fd.set("imageUrl", imageUrl);
      if (matchId) fd.set("matchId", matchId);
      const result = await createPost(fd);
      if (result.error) {
        toast.push(result.error, "error");
        return;
      }
      toast.push("Posted to Explore", "success");
      setBody("");
      setImageUrl("");
      setMatchId("");
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="lg">
        Post
      </Button>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Share a match moment</h2>
        <button
          type="button"
          className="text-sm text-muted hover:text-foreground"
          onClick={() => {
            if (uploading || pending) return;
            setOpen(false);
          }}
        >
          Cancel
        </button>
      </div>
      <div className="mt-4 space-y-4">
        <div>
          <Label htmlFor="post-body">What happened?</Label>
          <Textarea
            id="post-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Great chase at the ground today… add a photo and tag the vibe."
            maxLength={2000}
            rows={4}
          />
        </div>

        {matchOptions.length > 0 && (
          <div>
            <Label>Link a match (optional)</Label>
            <Select value={matchId} onChange={(e) => setMatchId(e.target.value)}>
              <option value="">No match linked</option>
              {matchOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </Select>
          </div>
        )}

        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="Post preview" className="h-56 w-full rounded-xl object-cover" />
        ) : (
          <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted">
            {uploading ? "Uploading photo…" : "Add a photo to make it pop"}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading || pending}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? "Uploading…" : imageUrl ? "Change photo" : "Add photo"}
          </Button>
          {imageUrl && !uploading && (
            <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setImageUrl("")}>
              Remove photo
            </Button>
          )}
          <Button type="button" size="sm" disabled={!canPublish} onClick={submit} className="ml-auto">
            {pending ? "Posting…" : uploading ? "Wait for photo…" : "Publish"}
          </Button>
        </div>
        <p className="text-xs text-muted">
          Post text, a photo, or both. Empty posts are blocked — wait for the photo to finish if you add one.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={onPickImage}
        />
      </div>
    </div>
  );
}
