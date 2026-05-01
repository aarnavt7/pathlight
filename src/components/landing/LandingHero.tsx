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
            Accessibility navigation for blind and low-vision travelers
          </p>
          <h1 className="text-5xl font-semibold leading-none text-white sm:text-7xl lg:text-8xl">
            Route for confidence,
            <br />
            not just distance.
          </h1>
          <p className="mt-5 text-2xl font-medium text-white sm:text-3xl">
            Pathlight removes mobility barriers in unfamiliar public spaces.
          </p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-200 sm:text-lg">
            A browser-based accessibility routing system that helps blind and low-vision
            travelers navigate airports, campuses, hospitals, and event venues using
            landmark-guided routing, hazard rerouting, high-contrast simplification, and
            measurable before-and-after proof.
          </p>
          <div className="mt-6 grid max-w-2xl gap-3 text-sm text-zinc-200 sm:grid-cols-3">
            <div className="rounded-md border border-white/10 bg-black/40 px-4 py-3">
              Fewer corrections
            </div>
            <div className="rounded-md border border-white/10 bg-black/40 px-4 py-3">
              Lower hazard exposure
            </div>
            <div className="rounded-md border border-white/10 bg-black/40 px-4 py-3">
              Higher route confidence
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sim"
              className="rounded-md bg-[var(--brand-orange)] px-5 py-3 text-center text-sm font-bold uppercase tracking-[0.14em] text-black"
            >
              Open demo
            </Link>
            <a
              href="#proof"
              className="rounded-md border border-white/20 bg-black/45 px-5 py-3 text-center text-sm font-bold uppercase tracking-[0.14em] text-white"
            >
              See proof
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
