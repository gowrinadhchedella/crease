import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { getPlayerMatchCounts, getPlayerCareerSnippet } from "@/lib/data-social";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ProBadge } from "@/components/shared/ProBadge";
import { AvailabilityToggle } from "@/components/profile/AvailabilityToggle";
import { MatchCountBadges } from "@/components/profile/MatchCountBadges";
import {
  BALL_PREFERENCES,
  BATTING_STYLES,
  BOWLING_STYLES,
  PLAYER_ROLES,
  PREFERRED_TIMES,
  SKILL_LEVELS,
  WEEKDAYS,
  labelFor,
} from "@/lib/constants";

export const metadata = { title: "My Profile" };

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const cd = profile.cricket_details;
  const [counts, career] = await Promise.all([
    getPlayerMatchCounts(profile.id),
    getPlayerCareerSnippet(profile.id),
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-6 text-center sm:flex-row sm:text-left">
        <Avatar src={profile.avatar_url} name={profile.full_name} size="xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-xl font-bold">{profile.full_name}</h1>
            {profile.is_pro && <ProBadge />}
          </div>
          <p className="text-sm text-muted">@{profile.username}</p>
          {profile.city && <p className="mt-1 text-sm text-muted">📍 {profile.city}</p>}
          {profile.bio && <p className="mt-2 text-sm text-foreground/80">{profile.bio}</p>}
          <MatchCountBadges
            matchesPlayed={counts.matchesPlayed}
            matchesCreated={counts.matchesCreated}
          />
        </div>
        <Button href="/profile/edit" variant="secondary" size="sm">
          Edit Profile
        </Button>
      </div>

      <div className="mt-4">
        {cd && <AvailabilityToggle initialStatus={cd.availability_status} />}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Career runs" value={String(career.runs)} />
        <StatCard label="Strike rate" value={career.strikeRate != null ? String(career.strikeRate) : "—"} />
        <StatCard label="Wickets" value={String(career.wickets)} />
        <StatCard label="Economy" value={career.economy != null ? String(career.economy) : "—"} />
      </div>

      {cd ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard label="Role" value={labelFor(PLAYER_ROLES, cd.role)} />
          <StatCard label="Batting" value={labelFor(BATTING_STYLES, cd.batting_style)} />
          <StatCard label="Bowling" value={labelFor(BOWLING_STYLES, cd.bowling_style)} />
          <StatCard label="Skill Level" value={labelFor(SKILL_LEVELS, cd.skill_level)} />
          <StatCard label="Ball Preference" value={labelFor(BALL_PREFERENCES, cd.ball_preference)} />
          <StatCard label="Preferred Time" value={labelFor(PREFERRED_TIMES, cd.preferred_time)} />
          <StatCard label="Max Travel" value={`${cd.max_travel_km} km`} />
          <StatCard
            label="Preferred Days"
            value={
              cd.preferred_days.length
                ? cd.preferred_days.map((d) => labelFor(WEEKDAYS, d)?.slice(0, 3)).join(", ")
                : "—"
            }
            span
          />
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">
          You haven&apos;t added your cricket details yet.{" "}
          <a href="/profile/edit" className="text-lime-dim hover:underline">
            Add them now
          </a>
          .
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, span }: { label: string; value: string; span?: boolean }) {
  return (
    <div className={`rounded-xl border border-border bg-surface p-3.5 ${span ? "col-span-2 sm:col-span-3" : ""}`}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
