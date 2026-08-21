import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/data";
import { ConnectionCard, type ConnectionListItem } from "@/components/connections/ConnectionCard";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata = { title: "My Connections" };

export default async function ConnectionsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const supabase = await createClient();
  const { data } = await supabase
    .from("connections")
    .select(
      "id, status, requester_id, addressee_id, requester:profiles!connections_requester_id_fkey(id, full_name, username, avatar_url, is_pro), addressee:profiles!connections_addressee_id_fkey(id, full_name, username, avatar_url, is_pro)"
    )
    .or(`requester_id.eq.${currentUser.id},addressee_id.eq.${currentUser.id}`)
    .order("created_at", { ascending: false });

  const rows = data ?? [];

  function toItem(row: (typeof rows)[number]): ConnectionListItem {
    const isRequester = row.requester_id === currentUser!.id;
    const other = isRequester ? row.addressee : row.requester;
    const direction =
      row.status === "accepted" ? "accepted" : isRequester ? "outgoing" : "incoming";
    return {
      connectionId: row.id,
      userId: other.id,
      fullName: other.full_name,
      username: other.username,
      avatarUrl: other.avatar_url,
      isPro: other.is_pro,
      direction,
    };
  }

  const incoming = rows.filter((r) => r.status === "pending" && r.addressee_id === currentUser.id).map(toItem);
  const outgoing = rows.filter((r) => r.status === "pending" && r.requester_id === currentUser.id).map(toItem);
  const accepted = rows.filter((r) => r.status === "accepted").map(toItem);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">My Connections</h1>
      <p className="mt-1 text-sm text-muted">Players you&apos;ve connected with, and pending requests.</p>

      {incoming.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            Incoming Requests ({incoming.length})
          </h2>
          <div className="space-y-2">
            {incoming.map((item) => (
              <ConnectionCard key={item.connectionId} item={item} />
            ))}
          </div>
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            Sent Requests ({outgoing.length})
          </h2>
          <div className="space-y-2">
            {outgoing.map((item) => (
              <ConnectionCard key={item.connectionId} item={item} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          Connections ({accepted.length})
        </h2>
        {accepted.length > 0 ? (
          <div className="space-y-2">
            {accepted.map((item) => (
              <ConnectionCard key={item.connectionId} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🤝"
            title="No connections yet"
            description="Find players near you and send a connection request to get started."
          />
        )}
      </section>
    </div>
  );
}
