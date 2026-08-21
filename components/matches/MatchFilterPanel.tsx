"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BALL_TYPES, MATCH_FORMATS, TRAVEL_DISTANCES } from "@/lib/constants";
import { getBrowserLocation } from "@/lib/geo";

export function MatchFilterPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [locating, setLocating] = useState(false);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  async function handleNearMe() {
    setLocating(true);
    try {
      const { lat, lng } = await getBrowserLocation();
      const params = new URLSearchParams(searchParams.toString());
      params.set("lat", String(lat));
      params.set("lng", String(lng));
      if (!params.get("radius")) params.set("radius", "25");
      router.push(`${pathname}?${params.toString()}`);
    } catch {
      // Silently ignore — user can still browse without location.
    } finally {
      setLocating(false);
    }
  }

  const hasLocation = searchParams.has("lat");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        className="w-auto min-w-[9rem]"
        value={searchParams.get("format") ?? ""}
        onChange={(e) => updateParam("format", e.target.value)}
      >
        <option value="">All Formats</option>
        {MATCH_FORMATS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </Select>

      <Select
        className="w-auto min-w-[9rem]"
        value={searchParams.get("ball") ?? ""}
        onChange={(e) => updateParam("ball", e.target.value)}
      >
        <option value="">Any Ball Type</option>
        {BALL_TYPES.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </Select>

      {hasLocation && (
        <Select
          className="w-auto min-w-[8rem]"
          value={searchParams.get("radius") ?? "25"}
          onChange={(e) => updateParam("radius", e.target.value)}
        >
          {TRAVEL_DISTANCES.map((d) => (
            <option key={d} value={d}>
              Within {d} km
            </option>
          ))}
        </Select>
      )}

      <Button variant={hasLocation ? "primary" : "secondary"} size="md" onClick={handleNearMe} disabled={locating}>
        {locating ? "Locating…" : hasLocation ? "📍 Near Me" : "📍 Sort by Distance"}
      </Button>
    </div>
  );
}
