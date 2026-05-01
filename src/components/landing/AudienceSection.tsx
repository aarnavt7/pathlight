const audiences = [
  "Blind travelers who rely on short landmark-first cues",
  "Low-vision travelers who need contrast, simplification, and safer visual geometry",
  "Schools and public venues that want to test more accessible routes before deployment",
];

export function AudienceSection() {
  return (
    <section className="bg-[#09090b] px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Who it helps
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Accessibility support that adapts to different vision-related barriers.
          </h2>
          <p className="mt-4 text-sm leading-6 text-[var(--landing-muted)]">
            Pathlight is designed around real mobility friction: landmark scarcity, poor contrast, clutter,
            crowd pressure, and unexpected route changes.
          </p>
        </div>
        <div className="grid gap-3">
          {audiences.map((item) => (
            <div
              key={item}
              className="rounded-md border border-[var(--landing-line)] bg-[var(--landing-panel)] px-4 py-4 text-sm leading-6 text-zinc-200"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
