const proofCards = [
  {
    stat: "Before / After",
    title: "Replay makes impact visible",
    body: "Judges can scrub the same scenario and directly compare generic shortest-path routing against Pathlight's accessibility-aware route.",
  },
  {
    stat: "Lower Drift",
    title: "Pathlight reduces route confusion",
    body: "The simulator tracks drift, corrections, hazard exposure, and stress load to show why accessible confidence matters.",
  },
  {
    stat: "Broader Use",
    title: "Built for more than airports",
    body: "The same routing model can support campuses, hospitals, malls, transit hubs, and event venues.",
  },
];

export function ProofSection() {
  return (
    <section id="proof" className="bg-[#070708] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Proof of improvement
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Pathlight proves that a safer route can be better than the shortest route.
          </h2>
          <p className="mt-4 text-sm leading-6 text-[var(--landing-muted)]">
            Instead of asking judges to trust the idea, Pathlight produces measurable before-and-after evidence.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {proofCards.map((card) => (
            <article
              key={card.title}
              className="rounded-lg border border-[var(--landing-line)] bg-[var(--landing-panel)] p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-orange)]">
                {card.stat}
              </p>
              <h3 className="mt-3 text-xl font-semibold text-white">{card.title}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--landing-muted)]">{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
