"use client";

import { useActionState, useEffect, useState } from "react";
import {
  saveBasicInfo,
  saveCricketDetails,
  completeOnboarding,
  type ProfileActionState,
} from "@/lib/actions/profile";
import {
  BALL_PREFERENCES,
  BATTING_STYLES,
  BOWLING_STYLES,
  PLAYER_ROLES,
  PREFERRED_TIMES,
  SKILL_LEVELS,
  TRAVEL_DISTANCES,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { RadioCards } from "@/components/profile/RadioCards";
import { DaysSelector } from "@/components/profile/DaysSelector";
import { LocationField } from "@/components/profile/LocationField";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { cn } from "@/lib/utils";
import type { Profile, CricketDetails } from "@/lib/data";

const initialState: ProfileActionState = { error: null };
const steps = ["Basic Info", "Cricket Details", "Finish"];

export function ProfileSetupWizard({
  profile,
  cricketDetails,
}: {
  profile: Profile;
  cricketDetails: CricketDetails | null;
}) {
  const [step, setStep] = useState(0);
  const [basicState, basicAction, basicPending] = useActionState(saveBasicInfo, initialState);
  const [cricketState, cricketAction, cricketPending] = useActionState(
    saveCricketDetails,
    initialState
  );

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <div className="mb-8 flex items-center gap-2">
        {steps.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                i <= step ? "border-lime bg-lime text-lime-foreground" : "border-border text-muted"
              )}
            >
              {i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={cn("h-px flex-1", i < step ? "bg-lime" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h1 className="text-xl font-bold">Basic Information</h1>
          <p className="mt-1 text-sm text-muted">Tell other players a bit about yourself.</p>

          <form action={basicAction} className="mt-6 space-y-4">
            <AvatarUploader name={profile.full_name} initialUrl={profile.avatar_url} />

            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" defaultValue={profile.full_name} required />
            </div>
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                name="username"
                defaultValue={profile.username}
                required
                maxLength={32}
                autoComplete="username"
              />
            </div>
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                placeholder="Opening batsman, weekend cricketer…"
                maxLength={280}
              />
            </div>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input id="age" name="age" type="number" min={5} max={100} defaultValue={profile.age ?? ""} />
            </div>

            <LocationField
              defaultCity={profile.city}
              defaultLat={profile.lat}
              defaultLng={profile.lng}
            />

            {basicState.error && <p className="text-sm text-red-400">{basicState.error}</p>}

            <Button type="submit" className="w-full" disabled={basicPending}>
              {basicPending ? "Saving…" : "Continue"}
            </Button>
          </form>

          {basicState.success && (
            <AutoAdvance onAdvance={() => setStep(1)} />
          )}
        </div>
      )}

      {step === 1 && (
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h1 className="text-xl font-bold">Cricket Details</h1>
          <p className="mt-1 text-sm text-muted">
            This helps us match you with the right players and matches.
          </p>

          <form action={cricketAction} className="mt-6 space-y-5">
            <div>
              <Label>Primary role</Label>
              <RadioCards name="role" options={PLAYER_ROLES} defaultValue={cricketDetails?.role} columns={4} />
            </div>
            <div>
              <Label>Batting style</Label>
              <RadioCards
                name="battingStyle"
                options={BATTING_STYLES}
                defaultValue={cricketDetails?.batting_style}
              />
            </div>
            <div>
              <Label>Bowling style</Label>
              <RadioCards
                name="bowlingStyle"
                options={BOWLING_STYLES}
                defaultValue={cricketDetails?.bowling_style ?? "none"}
                columns={3}
              />
            </div>
            <div>
              <Label>Skill level</Label>
              <RadioCards
                name="skillLevel"
                options={SKILL_LEVELS}
                defaultValue={cricketDetails?.skill_level}
                columns={4}
              />
            </div>
            <div>
              <Label>Ball preference</Label>
              <RadioCards
                name="ballPreference"
                options={BALL_PREFERENCES}
                defaultValue={cricketDetails?.ball_preference ?? "both"}
                columns={3}
              />
            </div>
            <div>
              <Label>Preferred playing days</Label>
              <DaysSelector name="preferredDays" defaultValue={cricketDetails?.preferred_days ?? []} />
            </div>
            <div>
              <Label>Preferred time</Label>
              <RadioCards
                name="preferredTime"
                options={PREFERRED_TIMES}
                defaultValue={cricketDetails?.preferred_time ?? undefined}
                columns={4}
              />
            </div>
            <div>
              <Label>Max travel distance</Label>
              <RadioCards
                name="maxTravelKm"
                options={TRAVEL_DISTANCES.map((d) => ({ value: String(d), label: `${d} km` }))}
                defaultValue={String(cricketDetails?.max_travel_km ?? 10)}
                columns={4}
              />
            </div>

            <input type="hidden" name="availabilityStatus" value="available" />

            {cricketState.error && <p className="text-sm text-red-400">{cricketState.error}</p>}

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={cricketPending}>
                {cricketPending ? "Saving…" : "Continue"}
              </Button>
            </div>
          </form>

          {cricketState.success && <AutoAdvance onAdvance={() => setStep(2)} />}
        </div>
      )}

      {step === 2 && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-lime/10 text-3xl">
            🏏
          </div>
          <h1 className="text-xl font-bold">You&apos;re all set!</h1>
          <p className="mt-1.5 text-sm text-muted">
            Your Crease profile is ready. Time to find players and matches near you.
          </p>
          <form action={completeOnboarding} className="mt-6">
            <Button type="submit" className="w-full">
              Go to Dashboard
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}

function AutoAdvance({ onAdvance }: { onAdvance: () => void }) {
  useEffect(onAdvance, [onAdvance]);
  return null;
}
