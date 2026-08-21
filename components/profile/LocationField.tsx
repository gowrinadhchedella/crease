"use client";

import { useState } from "react";
import { getBrowserLocation } from "@/lib/geo";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

export function LocationField({
  defaultCity,
  defaultLat,
  defaultLng,
}: {
  defaultCity?: string | null;
  defaultLat?: number | null;
  defaultLng?: number | null;
}) {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    defaultLat && defaultLng ? { lat: defaultLat, lng: defaultLng } : null
  );
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function detect() {
    setStatus("loading");
    try {
      const loc = await getBrowserLocation();
      setCoords(loc);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <Label htmlFor="city">City</Label>
      <div className="flex gap-2">
        <Input id="city" name="city" defaultValue={defaultCity ?? ""} placeholder="e.g. Vijayawada" />
        <Button type="button" variant="secondary" size="md" onClick={detect} disabled={status === "loading"}>
          {status === "loading" ? "Locating…" : "📍 Detect"}
        </Button>
      </div>
      <input type="hidden" name="lat" value={coords?.lat ?? ""} />
      <input type="hidden" name="lng" value={coords?.lng ?? ""} />
      {coords && (
        <p className="mt-1.5 text-xs text-lime-dim">Location detected — used only for nearby match/player distance.</p>
      )}
      {status === "error" && (
        <p className="mt-1.5 text-xs text-red-400">
          Couldn&apos;t access your location. You can still type your city manually.
        </p>
      )}
    </div>
  );
}
