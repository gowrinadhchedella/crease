"use client";

import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { markNotificationRead } from "@/lib/actions/notifications";
import type { Tables } from "@/lib/types/database.types";

const ICONS: Record<string, string> = {
  join_request_received: "🙋",
  join_request_accepted: "✅",
  join_request_rejected: "❌",
  join_request_sent: "📨",
  match_fee_claimed: "₹",
  invitation_received: "✉️",
  invitation_accepted: "✅",
  invitation_declined: "❌",
  connection_request_received: "🤝",
  connection_request_accepted: "🤝",
  waitlist_slot_opened: "⏳",
  team_full: "🏏",
  match_reminder: "⏰",
  match_cancelled: "🚫",
  removed_from_match: "⚠️",
  subscription_activated: "⭐",
  subscription_expiring: "⏳",
  generic: "🔔",
};

function timeAgo(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NotificationCard({ notification }: { notification: Tables<"notifications"> }) {
  const [isPending, startTransition] = useTransition();

  const href = notification.link_url ?? (notification.related_match_id ? `/matches/${notification.related_match_id}` : null);

  function handleClick() {
    if (!notification.is_read) {
      startTransition(() => markNotificationRead(notification.id));
    }
  }

  const content = (
    <div
      onClick={handleClick}
      className={cn(
        "flex gap-3 rounded-xl border p-4 transition-colors",
        notification.is_read ? "border-border bg-surface" : "border-lime/30 bg-lime/5",
        href && "cursor-pointer hover:border-lime/50"
      )}
    >
      <span className="text-xl">{ICONS[notification.type] ?? "🔔"}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{notification.title}</p>
        {notification.body && <p className="mt-0.5 text-sm text-muted">{notification.body}</p>}
        <p className="mt-1 text-xs text-muted">{timeAgo(notification.created_at)}</p>
      </div>
      {!notification.is_read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-lime" />}
    </div>
  );

  if (href) {
    return (
      <SmoothLink href={href} className="block">
        {content}
      </SmoothLink>
    );
  }

  return <div onClick={handleClick}>{content}</div>;
}
