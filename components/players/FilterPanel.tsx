"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  BALL_PREFERENCES,
  PLAYER_ROLES,
  SKILL_LEVELS,
  TRAVEL_DISTANCES,
} from "@/lib/constants";
import { GeolocationRequestError, getBrowserLocation } from "@/lib/geo";
import { SearchBar } from "@/components/shared/SearchBar";

export function FilterPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  async function handleNearMe() {
    setLocating(true);
    setError(null);
    try {
      const { lat, lng } = await getBrowserLocation({ fresh: true });
      const params = new URLSearchParams(searchParams.toString());
      params.set("lat", lat.toFixed(6));
      params.set("lng", lng.toFixed(6));
      if (!params.get("radius")) params.set("radius", "25");
      router.push(`${pathname}?${params.toString()}`);
    } catch (err) {
      setError(
        err instanceof GeolocationRequestError
          ? err.message
          : "Could not get your location. Allow permission and try again."
      );
    } finally {
      setLocating(false);
    }
  }

  const hasLocation = searchParams.has("lat") && searchParams.has("lng");

  return (
    <div className="space-y-3">
      <SearchBar placeholder="Search players by name or username…" />
      <div className="flex flex-wrap items-center gap-2">
        <Select
          className="w-auto min-w-[9rem]"
          value={searchParams.get("role") ?? ""}
          onChange={(e) => updateParam("role", e.target.value)}
        >
          <option value="">All Roles</option>
          {PLAYER_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>

        <Select
          className="w-auto min-w-[9rem]"
          value={searchParams.get("skill") ?? ""}
          onChange={(e) => updateParam("skill", e.target.value)}
        >
          <option value="">All Skill Levels</option>
          {SKILL_LEVELS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>

        <Select
          className="w-auto min-w-[9rem]"
          value={searchParams.get("ball") ?? ""}
          onChange={(e) => updateParam("ball", e.target.value)}
        >
          <option value="">Any Ball Type</option>
          {BALL_PREFERENCES.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </Select>

        <Select
          className="w-auto min-w-[9rem]"
          value={searchParams.get("availability") ?? ""}
          onChange={(e) => updateParam("availability", e.target.value)}
        >
          <option value="">Any Availability</option>
          <option value="available">Available Now</option>
          <option value="unavailable">Unavailable</option>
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

        <Button
          variant={hasLocation ? "primary" : "secondary"}
          size="md"
          onClick={handleNearMe}
          disabled={locating}
        >
          {locating ? "Locating…" : "📍 Near Me"}
        </Button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {hasLocation && !error && (
        <p className="text-xs text-lime-dim">Sorting by exact distance from your current location.</p>
      )}
    </div>
  );
}
