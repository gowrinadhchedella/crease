"use client";

import { ToastProvider } from "@/components/ui/Toast";
import { PageTransitionProvider } from "@/components/transitions/PageTransitionProvider";
import { CinematicScene } from "@/components/cinematic/CinematicScene";
import { CricketCursor } from "@/components/ui/CricketCursor";
import { CreaseUmpire } from "@/components/ui/CreaseUmpire";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CinematicScene>
      <CricketCursor />
      <CreaseUmpire />
      <PageTransitionProvider>
        <ToastProvider>{children}</ToastProvider>
      </PageTransitionProvider>
    </CinematicScene>
  );
}
