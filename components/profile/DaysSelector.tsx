"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "@/lib/constants";

export function DaysSelector({ name, defaultValue = [] }: { name: string; defaultValue?: string[] }) {
  const [selected, setSelected] = useState<string[]>(defaultValue);

  function toggle(value: string) {
    setSelected((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  return (
    <div className="flex flex-wrap gap-2">
      {WEEKDAYS.map((day) => (
        <label key={day.value}>
          <input
            type="checkbox"
            name={name}
            value={day.value}
            checked={selected.includes(day.value)}
            onChange={() => toggle(day.value)}
            className="peer sr-only"
          />
          <span
            className={cn(
              "inline-flex cursor-pointer select-none items-center rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-muted transition-colors hover:border-lime/40",
              selected.includes(day.value) && "border-lime bg-lime/10 text-lime-dim"
            )}
          >
            {day.label.slice(0, 3)}
          </span>
        </label>
      ))}
    </div>
  );
}
