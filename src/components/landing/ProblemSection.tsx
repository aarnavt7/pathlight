const points = [
  {
    title: "Unfamiliar spaces remove context",
    body: "Large checkpoints, campuses, and concourses can erase spatial confidence when landmarks are sparse or hard to interpret.",
  },
  {
    title: "Generic routing ignores accessibility",
    body: "Shortest-path guidance does not account for crowd pressure, low contrast, glare, temporary barriers, or landmark continuity.",
  },
  {
    title: "Teams need measurable proof",
    body: "Pathlight compares route outcomes so schools and public-space teams can inspect drift, corrections, stress load, and confidence gains.",
  },
];

export function ProblemSection() {
  return (
    <section className="bg-[#080809] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Why this matters
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Accessible navigation should optimize for independent mobility, not only efficiency.
          </h2>
          <p className="mt-4 text-sm leading-6 text-[var(--landing-muted)]">
            Pathlight is designed for blind and low-vision travelers who need routes they can trust in high-stress public environments.
          </p>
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
