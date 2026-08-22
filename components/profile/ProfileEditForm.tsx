"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  saveBasicInfo,
  saveCricketDetails,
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
import { useToast } from "@/components/ui/Toast";
import type { Profile, CricketDetails } from "@/lib/data";

const initialState: ProfileActionState = { error: null };

export function ProfileEditForm({
  profile,
  cricketDetails,
}: {
  profile: Profile;
  cricketDetails: CricketDetails | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [basicState, basicAction, basicPending] = useActionState(saveBasicInfo, initialState);
  const [cricketState, cricketAction, cricketPending] = useActionState(
    saveCricketDetails,
    initialState
  );
  const sawBasicSuccess = useRef(false);
  const sawCricketSuccess = useRef(false);

  useEffect(() => {
    if (basicPending) {
      sawBasicSuccess.current = false;
      return;
    }
    if (basicState.success && !sawBasicSuccess.current) {
      sawBasicSuccess.current = true;
      toast.push("Profile updated", "success");
    }
  }, [basicState.success, basicPending, toast]);

  useEffect(() => {
    if (cricketPending) {
      sawCricketSuccess.current = false;
      return;
    }
    if (cricketState.success && !sawCricketSuccess.current) {
      sawCricketSuccess.current = true;
      toast.push("Cricket details updated", "success");
    }
  }, [cricketState.success, cricketPending, toast]);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <button
        onClick={() => router.push("/profile")}
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to profile
      </button>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-lg font-bold">Basic Information</h2>
        <form action={basicAction} className="mt-5 space-y-4">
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
            <Textarea id="bio" name="bio" defaultValue={profile.bio ?? ""} maxLength={280} />
          </div>
          <div>
            <Label htmlFor="age">Age</Label>
            <Input id="age" name="age" type="number" min={5} max={100} defaultValue={profile.age ?? ""} />
          </div>
          <LocationField defaultCity={profile.city} defaultLat={profile.lat} defaultLng={profile.lng} />

          {basicState.error && <p className="text-sm text-red-400">{basicState.error}</p>}
          <Button type="submit" disabled={basicPending}>
            {basicPending ? "Saving…" : "Save Basic Info"}
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-lg font-bold">Cricket Details</h2>
        <form action={cricketAction} className="mt-5 space-y-5">
          <div>
            <Label>Primary role</Label>
            <RadioCards name="role" options={PLAYER_ROLES} defaultValue={cricketDetails?.role} columns={4} />
          </div>
          <div>
            <Label>Batting style</Label>
            <RadioCards name="battingStyle" options={BATTING_STYLES} defaultValue={cricketDetails?.batting_style} />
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
            <RadioCards name="skillLevel" options={SKILL_LEVELS} defaultValue={cricketDetails?.skill_level} columns={4} />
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
          <input
            type="hidden"
            name="availabilityStatus"
            value={cricketDetails?.availability_status ?? "available"}
          />

          {cricketState.error && <p className="text-sm text-red-400">{cricketState.error}</p>}
          <Button type="submit" disabled={cricketPending}>
            {cricketPending ? "Saving…" : "Save Cricket Details"}
          </Button>
        </form>
      </section>
    </div>
  );
}
