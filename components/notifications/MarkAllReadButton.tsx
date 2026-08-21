"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { markAllNotificationsRead } from "@/lib/actions/notifications";

export function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => markAllNotificationsRead())}
    >
      Mark all as read
    </Button>
  );
}
