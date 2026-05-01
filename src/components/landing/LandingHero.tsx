import Link from "next/link";
import { SimCanvas } from "@/components/scene/SimCanvas";

export function LandingHero() {
  return (
    <section className="relative min-h-[88vh] overflow-hidden border-b border-[var(--landing-line)]">
      <div className="absolute inset-0">
        <SimCanvas variant="landing" />
      </div>
      <div className="absolute inset-0 bg-black/35" />
      <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-7xl items-center px-4 pb-16 pt-24 sm:px-6">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-[var(--brand-orange)]">
            Accessibility navigation digital twin
          </p>
          <h1 className="text-6xl font-semibold leading-none text-white sm:text-7xl lg:text-8xl">
            Pathlight.
          </h1>
          <p className="mt-5 text-2xl font-medium text-white sm:text-3xl">
            Navigate with confidence.
          </p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-200 sm:text-lg">
            A browser-based accessibility navigation digital twin for blind and low-vision
            travelers, with landmark-guided routing, hazard rerouting, low-vision scene
            simplification, and replayable before/after journeys.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sim"
              className="rounded-md bg-[var(--brand-orange)] px-5 py-3 text-center text-sm font-bold uppercase tracking-[0.14em] text-black"
            >
              Open Pathlight
            </Link>
            <a
              href="#pipeline"
              className="rounded-md border border-white/20 bg-black/45 px-5 py-3 text-center text-sm font-bold uppercase tracking-[0.14em] text-white"
            >
              How it works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
