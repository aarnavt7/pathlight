"use client";

import { useEffect, type ReactNode } from "react";
import { GuidedRunDirector } from "./GuidedRunDirector";
import { GuidedTour } from "./GuidedTour";
import { WelcomeModal } from "./WelcomeModal";
import { useOnboardingStore } from "@/lib/store/onboardingStore";

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const status = useOnboardingStore((state) => state.status);
  const setStatus = useOnboardingStore((state) => state.setStatus);

  useEffect(() => {
    if (status === "idle") setStatus("welcome");
  }, [setStatus, status]);

  return (
    <>
      {children}
      <WelcomeModal />
      <GuidedTour />
      <GuidedRunDirector />
    </>
  );
}
