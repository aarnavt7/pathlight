"use client";

import { LandingHero } from "./LandingHero";
import { LandingNav } from "./LandingNav";
import { PipelineSection } from "./PipelineSection";
import { ProblemSection } from "./ProblemSection";

export function LandingPage() {
  return (
    <main className="min-h-screen bg-[var(--landing-bg)] text-[var(--landing-fg)]">
      <LandingNav />
      <LandingHero />
      <ProblemSection />
      <PipelineSection />
    </main>
  );
}
