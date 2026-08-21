"use client";

import { cn } from "@/lib/utils";

export function RadioCards({
  name,
  options,
  defaultValue,
  columns = 2,
}: {
  name: string;
  options: readonly { value: string; label: string }[];
  defaultValue?: string;
  columns?: 2 | 3 | 4;
}) {
  return (
    <div
      className={cn(
        "grid gap-2",
        columns === 2 && "grid-cols-2",
        columns === 3 && "grid-cols-3",
        columns === 4 && "grid-cols-2 sm:grid-cols-4"
      )}
    >
      {options.map((opt) => (
        <label key={opt.value}>
          <input
            type="radio"
            name={name}
            value={opt.value}
            defaultChecked={defaultValue === opt.value}
            className="peer sr-only"
            required
          />
          <span className="block cursor-pointer rounded-xl border border-border bg-surface px-3 py-2.5 text-center text-sm font-medium text-foreground/80 transition-colors peer-checked:border-lime peer-checked:bg-lime/10 peer-checked:text-lime-dim hover:border-lime/40">
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  );
}
