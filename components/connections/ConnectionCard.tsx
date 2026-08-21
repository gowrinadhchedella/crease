"use client";

import { useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ProBadge } from "@/components/shared/ProBadge";
import { useToast } from "@/components/ui/Toast";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import {
  acceptConnectionRequest,
  rejectConnectionRequest,
  removeConnection,
} from "@/lib/actions/connections";

export type ConnectionListItem = {
  connectionId: string;
  userId: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
  isPro: boolean;
  direction: "incoming" | "outgoing" | "accepted";
};

export function ConnectionCard({ item }: { item: ConnectionListItem }) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  function accept() {
    startTransition(async () => {
      try {
        await acceptConnectionRequest(item.connectionId);
        toast.push("Connection accepted", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function reject() {
    startTransition(async () => {
      try {
        await rejectConnectionRequest(item.connectionId);
        toast.push("Request declined", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function remove() {
    startTransition(async () => {
      try {
        await removeConnection(item.connectionId);
        toast.push("Connection removed", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
      <SmoothLink href={`/players/${item.userId}`}>
        <Avatar src={item.avatarUrl} name={item.fullName} size="md" />
      </SmoothLink>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <SmoothLink href={`/players/${item.userId}`} className="truncate font-semibold hover:text-lime-dim">
            {item.fullName}
          </SmoothLink>
          {item.isPro && <ProBadge size="xs" />}
        </div>
        <p className="text-sm text-muted">@{item.username}</p>
      </div>

      {item.direction === "incoming" && (
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="secondary" onClick={reject} disabled={isPending}>
            Decline
          </Button>
          <Button size="sm" onClick={accept} disabled={isPending}>
            Accept
          </Button>
        </div>
      )}
      {item.direction === "outgoing" && (
        <Button size="sm" variant="secondary" disabled>
          Pending
        </Button>
      )}
      {item.direction === "accepted" && (
        <Button size="sm" variant="secondary" onClick={remove} disabled={isPending}>
          Remove
        </Button>
      )}
    </div>
  );
}
