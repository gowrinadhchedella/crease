"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createMatch, type MatchActionState } from "@/lib/actions/matches";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select, Textarea } from "@/components/ui/Input";
import { RadioCards } from "@/components/profile/RadioCards";
import { LocationField } from "@/components/profile/LocationField";
import { GroundImageUploader } from "@/components/matches/GroundImageUploader";
import { BALL_TYPES, MATCH_FORMATS, SKILL_LEVELS, TEAM_SIZE_PRESETS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const initialState: MatchActionState = { error: null };

export function CreateMatchForm() {
  const [state, formAction, pending] = useActionState(createMatch, initialState);
  const [teamSize, setTeamSize] = useState<number | "custom">(11);
  const [entryFee, setEntryFee] = useState(0);
  // Captured client-side so the server stores the organizer's actual local
  // timezone instead of assuming UTC — otherwise a match's scheduled start
  // gets misread by the server's UTC clock and never flips to "live" at the
  // organizer's real local start time. Uncontrolled input: only a browser
  // API can supply this value, so it's set imperatively after mount.
  const timezoneInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (timezoneInputRef.current) {
      timezoneInputRef.current.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
  }, []);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="timezone" ref={timezoneInputRef} defaultValue="" />
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Match Details</h2>
        <p className="mt-1 text-sm text-muted">Name your game and set expectations for players.</p>
        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="title">Match name</Label>
            <Input id="title" name="title" required placeholder="e.g. Sunday Morning Cricket" />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="Anything players should know before joining…" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Location</h2>
        <p className="mt-1 text-sm text-muted">Help players find the ground and reach you.</p>
        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="groundName">Ground name</Label>
            <Input id="groundName" name="groundName" required placeholder="e.g. Benz Circle Ground" />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" placeholder="Street, landmark" />
          </div>
          <LocationField />
          <div>
            <Label htmlFor="contactPhone">Organizer phone number</Label>
            <Input
              id="contactPhone"
              name="contactPhone"
              type="tel"
              placeholder="e.g. +91 98765 43210"
              autoComplete="tel"
            />
            <p className="mt-1.5 text-xs text-muted">
              Shown on the match page so players can reach you about the game.
            </p>
          </div>
          <div>
            <Label>Ground photo</Label>
            <GroundImageUploader />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Date &amp; Time</h2>
        <p className="mt-1 text-sm text-muted">When does the match start?</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="matchDate">Date</Label>
            <Input id="matchDate" name="matchDate" type="date" required min={new Date().toISOString().slice(0, 10)} />
          </div>
          <div>
            <Label htmlFor="startTime">Start time</Label>
            <Input id="startTime" name="startTime" type="time" required />
          </div>
          <div>
            <Label htmlFor="endTime">Expected end time</Label>
            <Input id="endTime" name="endTime" type="time" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Format</h2>
        <p className="mt-1 text-sm text-muted">Ball type, overs, and who can join.</p>
        <div className="mt-4 space-y-4">
          <div>
            <Label>Match format</Label>
            <RadioCards name="format" options={MATCH_FORMATS} defaultValue="t20" columns={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="overs">Number of overs</Label>
              <Input id="overs" name="overs" type="number" min={1} defaultValue={20} />
            </div>
            <div>
              <Label htmlFor="entryFee">Entry fee (₹)</Label>
              <Input
                id="entryFee"
                name="entryFee"
                type="number"
                min={0}
                defaultValue={0}
                onChange={(e) => setEntryFee(Number(e.target.value) || 0)}
              />
            </div>
          </div>
          {entryFee > 0 && (
            <div>
              <Label htmlFor="upiId">Your UPI ID</Label>
              <Input
                id="upiId"
                name="upiId"
                required
                placeholder="e.g. yourname@upi"
                autoComplete="off"
              />
              <p className="mt-1.5 text-xs text-muted">
                Joiners will pay this fee to you via UPI QR before you can accept their request.
              </p>
            </div>
          )}
          <div>
            <Label>Ball type</Label>
            <RadioCards name="ballType" options={BALL_TYPES} defaultValue="tennis" />
          </div>
          <div>
            <Label htmlFor="skillRequirement">Skill level requirement (optional)</Label>
            <Select id="skillRequirement" name="skillRequirement" defaultValue="">
              <option value="">Any skill level</option>
              {SKILL_LEVELS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">Team Size</h2>
        <p className="mt-1 text-sm text-muted">Set slots for Team A and Team B.</p>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {TEAM_SIZE_PRESETS.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setTeamSize(size)}
                className={cn(
                  "rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium transition-colors hover:border-lime/40",
                  teamSize === size && "border-lime bg-lime/10 text-lime-dim"
                )}
              >
                {size} v {size}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTeamSize("custom")}
              className={cn(
                "rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium transition-colors hover:border-lime/40",
                teamSize === "custom" && "border-lime bg-lime/10 text-lime-dim"
              )}
            >
              Custom
            </button>
          </div>

          {teamSize === "custom" ? (
            <div>
              <Label htmlFor="playersPerTeam">Players per team</Label>
              <Input id="playersPerTeam" name="playersPerTeam" type="number" min={2} max={15} required />
            </div>
          ) : (
            <input type="hidden" name="playersPerTeam" value={teamSize} />
          )}

          <p className="text-sm text-muted">
            You&apos;ll automatically take the first slot on Team A. If you already have other players
            confirmed offline, add their count below.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="existingTeamACount">Already confirmed — Team A (excl. you)</Label>
              <Input id="existingTeamACount" name="existingTeamACount" type="number" min={0} defaultValue={0} />
            </div>
            <div>
              <Label htmlFor="existingTeamBCount">Already confirmed — Team B</Label>
              <Input id="existingTeamBCount" name="existingTeamBCount" type="number" min={0} defaultValue={0} />
            </div>
          </div>
        </div>
      </section>

      {state.error && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
          {state.error}
        </p>
      )}

      <div className="sticky bottom-20 z-10 -mx-1 border-t border-border/60 bg-background/90 px-1 py-3 backdrop-blur-md md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Creating match…" : "Create Match"}
        </Button>
      </div>
    </form>
  );
}
