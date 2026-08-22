import { Avatar } from "@/components/ui/Avatar";
import { ProBadge } from "@/components/shared/ProBadge";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import type { ExplorePost } from "@/lib/data-social";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

export function PostCard({ post }: { post: ExplorePost }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
        <SmoothLink href={`/players/${post.user.id}`}>
          <Avatar src={post.user.avatar_url} name={post.user.full_name} size="md" />
        </SmoothLink>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <SmoothLink href={`/players/${post.user.id}`} className="truncate font-bold hover:text-lime-dim">
              {post.user.full_name}
            </SmoothLink>
            {post.user.is_pro && <ProBadge size="xs" />}
          </div>
          <p className="text-xs text-muted">
            @{post.user.username} · {timeAgo(post.created_at)}
            {post.match_title && post.match_id ? (
              <>
                {" · "}
                <SmoothLink href={`/matches/${post.match_id}`} className="text-lime-dim hover:underline">
                  {post.match_title}
                </SmoothLink>
              </>
            ) : null}
          </p>
        </div>
      </div>

      {post.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image_url} alt="" className="max-h-[520px] w-full object-cover" />
      )}

      {post.body.trim() ? (
        <div className="px-4 py-4 sm:px-5">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{post.body}</p>
        </div>
      ) : null}
    </article>
  );
}
