import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/data";
import { MatchCard } from "@/components/matches/MatchCard";
import { InvitationCard, type InvitationItem } from "@/components/matches/InvitationCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import type { MatchWithTeams } from "@/lib/data";
import { formatMatchDate, formatMatchTime } from "@/lib/format";

export const metadata = { title: "My Matches" };

export default async function MyMatchesPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const supabase = await createClient();

  const [{ data: participantRows }, { data: createdMatches }, { data: pendingRequests }, { data: invitations }] =
    await Promise.all([
      supabase
        .from("match_participants")
        .select("matches(*, match_teams(*))")
        .eq("user_id", currentUser.id),
      supabase
        .from("matches")
        .select("*, match_teams(*)")
        .eq("creator_id", currentUser.id)
        .order("match_date", { ascending: false }),
      supabase
        .from("join_requests")
        .select("id, status, matches(id, title, match_date, start_time)")
        .eq("requester_id", currentUser.id)
        .eq("status", "pending"),
      supabase
        .from("match_invitations")
        .select("id, matches(id, title, match_date, start_time), profiles!match_invitations_inviter_id_fkey(full_name)")
        .eq("invitee_id", currentUser.id)
        .eq("status", "pending"),
    ]);

  const participantMatches = (participantRows ?? [])
    .map((r) => r.matches as unknown as MatchWithTeams)
    .filter(Boolean);

  const loadedMatches = [
    ...participantMatches,
    ...((createdMatches ?? []) as unknown as MatchWithTeams[]),
  ].filter((match, index, all) => all.findIndex((item) => item.id === match.id) === index);
  const lifecycle = await Promise.all(
    loadedMatches.map(async (match) => {
      const { data } = await supabase.rpc("sync_match_status" as never, { p_match_id: match.id } as never);
      return [match.id, data ?? match.status] as const;
    })
  );
  const statusByMatchId = new Map(lifecycle);
  const withCurrentStatus = (match: MatchWithTeams) => ({
    ...match,
    status: statusByMatchId.get(match.id) ?? match.status,
  });

  const currentParticipantMatches = participantMatches.map(withCurrentStatus);
  const currentCreatedMatches = ((createdMatches ?? []) as unknown as MatchWithTeams[]).map(withCurrentStatus);
  const upcoming = currentParticipantMatches.filter((m) => m.status === "upcoming");
  const past = [
    ...currentParticipantMatches.filter((m) => m.status === "completed"),
    ...currentCreatedMatches.filter((m) => m.status === "completed"),
  ].filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i) as MatchWithTeams[];

  const invitationItems: InvitationItem[] = (invitations ?? []).map((inv) => {
    const match = inv.matches as unknown as { id: string; title: string; match_date: string; start_time: string };
    const inviter = inv.profiles as unknown as { full_name: string };
    return {
      id: inv.id,
      matchId: match.id,
      matchTitle: match.title,
      matchDate: match.match_date,
      startTime: match.start_time,
      inviterName: inviter?.full_name ?? "Someone",
    };
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Matches</h1>
          <p className="mt-1 text-sm text-muted">Everything happening across your cricket matches.</p>
        </div>
        <Button href="/matches/create">Create Match</Button>
      </div>

      {invitationItems.length > 0 && (
        <Section title={`Match Invitations (${invitationItems.length})`}>
          <div className="space-y-2">
            {invitationItems.map((item) => (
              <InvitationCard key={item.id} item={item} />
            ))}
          </div>
        </Section>
      )}

      {pendingRequests && pendingRequests.length > 0 && (
        <Section title={`Pending Requests (${pendingRequests.length})`}>
          <div className="space-y-2">
            {pendingRequests.map((req) => {
              const match = req.matches as unknown as { id: string; title: string; match_date: string; start_time: string };
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface p-4"
                >
                  <div>
                    <SmoothLink href={`/matches/${match.id}`} className="font-semibold hover:text-lime-dim">
                      {match.title}
                    </SmoothLink>
                    <p className="text-xs text-muted">
                      {formatMatchDate(match.match_date)} · {formatMatchTime(match.start_time)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-muted">Awaiting organizer review</span>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="Upcoming Matches">
        {upcoming.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((m) => (
              <MatchCard key={m.id} match={m} showJoinButton={false} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🏏"
            title="No upcoming matches"
            description="Find a match to join or create your own."
            action={<Button href="/matches">Find Matches</Button>}
          />
        )}
      </Section>

      <Section title="Created Matches">
        {createdMatches && createdMatches.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {currentCreatedMatches.map((m) => (
              <MatchCard key={m.id} match={m} showJoinButton={false} />
            ))}
          </div>
        ) : (
          <EmptyState icon="📋" title="You haven't created any matches yet" />
        )}
      </Section>

      {past.length > 0 && (
        <Section title="Past Matches">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((m) => (
              <MatchCard key={m.id} match={m} showJoinButton={false} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      {children}
    </section>
  );
}
