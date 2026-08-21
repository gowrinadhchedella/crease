"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  acceptConnectionRequest,
  removeConnection,
  sendConnectionRequest,
} from "@/lib/actions/connections";

export type ConnectionState =
  | { status: "none" }
  | { status: "pending_sent"; connectionId: string }
  | { status: "pending_received"; connectionId: string }
  | { status: "accepted"; connectionId: string };

export function ConnectionButton({
  targetUserId,
  initial,
  size = "sm",
}: {
  targetUserId: string;
  initial: ConnectionState;
  size?: "sm" | "md";
}) {
  const [state, setState] = useState<ConnectionState>(initial);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  function handleConnect() {
    startTransition(async () => {
      try {
        await sendConnectionRequest(targetUserId);
        setState({ status: "pending_sent", connectionId: "" });
        toast.push("Connection request sent", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleAccept() {
    if (state.status !== "pending_received") return;
    const connectionId = state.connectionId;
    startTransition(async () => {
      try {
        await acceptConnectionRequest(connectionId);
        setState({ status: "accepted", connectionId });
        toast.push("Connection accepted", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  function handleRemove() {
    if (!("connectionId" in state) || !state.connectionId) return;
    const connectionId = state.connectionId;
    startTransition(async () => {
      try {
        await removeConnection(connectionId);
        setState({ status: "none" });
        toast.push("Connection removed", "success");
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Something went wrong", "error");
      }
    });
  }

  if (state.status === "accepted") {
    return (
      <Button variant="secondary" size={size} onClick={handleRemove} disabled={isPending}>
        ✓ Connected
      </Button>
    );
  }

  if (state.status === "pending_sent") {
    return (
      <Button variant="secondary" size={size} disabled>
        Request Sent
      </Button>
    );
  }

  if (state.status === "pending_received") {
    return (
      <Button size={size} onClick={handleAccept} disabled={isPending}>
        Accept Request
      </Button>
    );
  }

  return (
    <Button size={size} onClick={handleConnect} disabled={isPending}>
      {isPending ? "Sending…" : "Connect"}
    </Button>
  );
}
