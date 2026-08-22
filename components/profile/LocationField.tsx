"use client";

import { useEffect, useState } from "react";
import { lookupNetworkLocation } from "@/lib/geo";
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
  const [city, setCity] = useState(defaultCity ?? "");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    defaultLat != null && defaultLng != null ? { lat: defaultLat, lng: defaultLng } : null
  );
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCity || (defaultLat != null && defaultLng != null)) return;
    let cancelled = false;
    void (async () => {
      const loc = await lookupNetworkLocation();
      if (cancelled || !loc) return;
      setCoords({ lat: loc.lat, lng: loc.lng });
      if (loc.city) setCity(loc.city);
    })();
    return () => {
      cancelled = true;
    };
  }, [defaultCity, defaultLat, defaultLng]);

  async function detect() {
    setStatus("loading");
    setHint(null);

    const loc = await lookupNetworkLocation();
    if (loc) {
      setCoords({ lat: loc.lat, lng: loc.lng });
      if (loc.city) setCity(loc.city);
      setHint(loc.city ? `Detected ${loc.city}` : "Location captured");
    } else {
      setHint("Type your city (for example Vijayawada)");
    }

    setStatus("idle");
  }

  return (
    <div>
      <Label htmlFor="city">City</Label>
      <div className="flex gap-2">
        <Input
          id="city"
          name="city"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setHint(null);
          }}
          placeholder="e.g. Vijayawada"
          autoComplete="address-level2"
        />
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={detect}
          disabled={status === "loading"}
          className="shrink-0"
        >
          {status === "loading" ? "Locating…" : "📍 Detect"}
        </Button>
      </div>
      <input type="hidden" name="lat" value={coords?.lat ?? ""} />
      <input type="hidden" name="lng" value={coords?.lng ?? ""} />
      {hint && <p className="mt-1.5 text-xs text-lime-dim">{hint}</p>}
    </div>
  );
}
