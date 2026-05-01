const points = [
  {
    title: "Open floors erase context",
    body: "Large checkpoint halls and concourses often provide few tactile or audible references, making short paths harder to trust.",
  },
  {
    title: "Generic routing misses stress",
    body: "Shortest-path guidance does not understand crowd pressure, low-contrast turns, temporary barriers, or landmark continuity.",
  },
  {
    title: "Travelers need replayable proof",
    body: "Pathlight compares route outcomes so teams can inspect drift, corrections, off-route events, and assistive confidence.",
  },
];

export function ProblemSection() {
  return (
    <section className="bg-[#080809] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Why generic navigation fails
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Airport guidance must optimize for confidence, not only distance.
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {points.map((point) => (
            <article
              key={point.title}
              className="rounded-lg border border-[var(--landing-line)] bg-[var(--landing-panel)] p-5"
            >
              <h3 className="text-lg font-semibold text-white">{point.title}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--landing-muted)]">{point.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
