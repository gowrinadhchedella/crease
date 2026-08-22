import { redirect } from "next/navigation";
import { getCurrentProfile, getMyCreatedUpcomingMatches } from "@/lib/data";
import { getExplorePosts } from "@/lib/data-social";
import { CreatePostForm } from "@/components/explore/CreatePostForm";
import { PostCard } from "@/components/explore/PostCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Explore" };

export default async function ExplorePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const [posts, myMatches, created] = await Promise.all([
    getExplorePosts(50),
    getMyCreatedUpcomingMatches(profile.id),
    (async () => {
      const supabase = await createClient();
      const { data } = await supabase
        .from("matches")
        .select("id, title")
        .eq("creator_id", profile.id)
        .in("status", ["upcoming", "live", "completed"])
        .order("match_date", { ascending: false })
        .limit(20);
      return data ?? [];
    })(),
  ]);

  const matchOptions = [
    ...created.map((m) => ({ id: m.id, title: m.title })),
    ...myMatches
      .filter((m) => !created.some((c) => c.id === m.id))
      .map((m) => ({ id: m.id, title: m.title })),
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime">Explore</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Match moments</h1>
          <p className="mt-2 text-sm text-muted">
            Share photos and stories from the crease — like a cricket feed for your crew.
          </p>
        </div>
        <Button href="/stats" variant="secondary" size="sm">
          View stats
        </Button>
      </div>

      <div className="mt-6">
        <CreatePostForm matchOptions={matchOptions} />
      </div>

      <div className="mt-8 space-y-5">
        {posts.length === 0 ? (
          <EmptyState
            title="No posts yet"
            description="Be the first — post a photo from your last match."
          />
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
