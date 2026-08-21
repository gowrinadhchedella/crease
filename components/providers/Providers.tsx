"use client";

import { ToastProvider } from "@/components/ui/Toast";
import { PageTransitionProvider } from "@/components/transitions/PageTransitionProvider";
import { CinematicScene } from "@/components/cinematic/CinematicScene";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CinematicScene>
      <PageTransitionProvider>
        <ToastProvider>{children}</ToastProvider>
      </PageTransitionProvider>
    </CinematicScene>
  );
}
