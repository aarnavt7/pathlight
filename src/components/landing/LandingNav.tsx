import Link from "next/link";

export function LandingNav() {
  return (
    <header className="fixed left-0 right-0 top-0 z-30 border-b border-[var(--landing-line)] bg-black/70 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
          Pathlight
        </Link>
        <div className="flex items-center gap-2 text-sm text-[var(--landing-muted)]">
          <a href="#proof" className="hidden rounded-md px-3 py-2 hover:bg-white/10 sm:inline">
            Proof
          </a>
          <a href="#pipeline" className="hidden rounded-md px-3 py-2 hover:bg-white/10 sm:inline">
            How it works
          </a>
          <Link
            href="/sim"
            className="rounded-md bg-[var(--brand-orange)] px-3 py-2 font-semibold text-black"
          >
            Open demo
          </Link>
        </div>
      </nav>
    </header>
  );
}
