const pipeline = [
  "Choose traveler mode",
  "Compare baseline vs Pathlight route",
  "Experience the journey",
  "Replay and save",
];

const technology = [
  "Next.js App Router runtime",
  "Three.js terminal digital twin",
  "Zustand local simulator state",
  "Accessibility-aware routing engine",
  "Assistive prompt generator",
  "Baseline and Pathlight comparison",
  "LocalStorage preferences and summaries",
  "IndexedDB replay archive",
];

export function PipelineSection() {
  return (
    <section id="pipeline" className="bg-[#050505] px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Pipeline
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Route, guide, compare, preserve.
          </h2>
          <p className="mt-4 text-sm leading-6 text-[var(--landing-muted)]">
            Pathlight keeps the complete journey in the browser: setup choices, live state,
            comparison replay, saved summaries, and full replay samples.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {pipeline.map((item, index) => (
            <div key={item} className="rounded-lg border border-[var(--landing-line)] p-5">
              <span className="font-mono text-xs text-[var(--brand-orange)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-xl font-semibold text-white">{item}</h3>
            </div>
          ))}
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-white">Technology</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {technology.map((item) => (
              <div
                key={item}
                className="rounded-md border border-[var(--landing-line)] bg-white/[0.03] px-4 py-3 text-sm text-zinc-300"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
