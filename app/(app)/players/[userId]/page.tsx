import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, connectionStateFor, getMyCreatedUpcomingMatches } from "@/lib/data";
import { getPlayerMatchCounts, getPlayerCareerSnippet } from "@/lib/data-social";
import { Avatar } from "@/components/ui/Avatar";
import { ProBadge } from "@/components/shared/ProBadge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ConnectionButton } from "@/components/connections/ConnectionButton";
import { InviteToMatchButton } from "@/components/matches/InviteToMatchButton";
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
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userId: string }>;
}): Promise<Metadata> {
  const { userId } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name, username").eq("id", userId).maybeSingle();
  return {
    title: profile ? `${profile.full_name} (@${profile.username})` : "Player Profile",
  };
}

export default async function PublicPlayerProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect(`/login?next=/players/${userId}`);
  if (userId === currentUser.id) redirect("/profile");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*, cricket_details(*)")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) notFound();

  const { data: connectionRow } = await supabase
    .from("connections")
    .select("*")
    .or(`and(requester_id.eq.${currentUser.id},addressee_id.eq.${userId}),and(requester_id.eq.${userId},addressee_id.eq.${currentUser.id})`)
    .maybeSingle();

  const connectionState = connectionStateFor(currentUser.id, userId, connectionRow ?? undefined);
  const cd = profile.cricket_details as {
    role: string;
    batting_style: string;
    bowling_style: string;
    skill_level: string;
    ball_preference: string;
    preferred_time: string;
    preferred_days: string[];
    availability_status: "available" | "unavailable";
  } | null;
  const myMatches = await getMyCreatedUpcomingMatches(currentUser.id);
  const [counts, career] = await Promise.all([
    getPlayerMatchCounts(userId),
    getPlayerCareerSnippet(userId),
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
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <ConnectionButton targetUserId={userId} initial={connectionState} size="md" />
          <InviteToMatchButton inviteeId={userId} myMatches={myMatches} />
        </div>
      </div>

      {cd && (
        <div className="mt-4">
          <AvailabilityBadge status={cd.availability_status} />
        </div>
      )}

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
        <p className="mt-6 text-center text-sm text-muted">This player hasn&apos;t added cricket details yet.</p>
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
