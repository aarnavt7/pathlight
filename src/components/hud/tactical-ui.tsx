"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export function TacticalButton({
  children,
  onClick,
  active = false,
  disabled = false,
  variant = "default",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  variant?: "default" | "accent" | "danger";
  type?: "button" | "submit";
}) {
  const variantClass =
    variant === "accent"
      ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-black"
      : variant === "danger"
        ? "border-[var(--hud-danger)] bg-[var(--hud-danger)]/20 text-red-100"
        : "border-white/10 bg-white/[0.06] text-[var(--hud-fg)]";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-45 ${variantClass} ${
        active ? "shadow-[0_0_0_1px_var(--brand-orange)]" : ""
      }`}
    >
      {children}
    </button>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "ok" | "warn" | "danger";
}) {
  const toneClass =
    tone === "ok"
      ? "border-[var(--hud-ok)] text-[var(--hud-ok)]"
      : tone === "warn"
        ? "border-[var(--hud-warn)] text-[var(--hud-warn)]"
        : tone === "danger"
          ? "border-[var(--hud-danger)] text-[var(--hud-danger)]"
          : "border-white/15 text-zinc-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border bg-black/35 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${toneClass}`}
    >
      {children}
    </span>
  );
}

export function HudPanel({
  title,
  subtitle,
  children,
  storageKey,
  dataTour,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  storageKey: string;
  dataTour?: string;
  className?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(storageKey) === "collapsed");
    } catch {
      setCollapsed(false);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, collapsed ? "collapsed" : "open");
    } catch {
      // localStorage may be unavailable in private contexts.
    }
  }, [collapsed, storageKey]);

  return (
    <section
      data-tour={dataTour}
      className={`rounded-[var(--hud-radius-panel)] border border-[var(--hud-line)] bg-[var(--hud-panel)] shadow-2xl backdrop-blur ${className}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-[var(--hud-line)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold uppercase tracking-[0.14em] text-white">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-xs leading-5 text-[var(--hud-muted)]">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-xs text-zinc-300"
          aria-label={collapsed ? `Expand ${title}` : `Collapse ${title}`}
        >
          {collapsed ? "+" : "-"}
        </button>
      </header>
      {collapsed ? null : <div className="px-4 py-3">{children}</div>}
    </section>
  );
}

export function MetricRow({
  label,
  value,
  helper,
}: {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/[0.06] py-2 last:border-b-0">
      <span className="min-w-0 text-xs text-[var(--hud-muted)]">{label}</span>
      <span className="text-right font-mono text-xs font-semibold text-white">{value}</span>
      {helper ? (
        <span className="col-span-2 text-[0.68rem] leading-4 text-zinc-500">{helper}</span>
      ) : null}
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1 block text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-[var(--hud-muted)]">
      {children}
    </label>
  );
}

export function SelectControl({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-md border border-white/10 bg-black/45 px-3 py-2 text-sm text-white outline-none focus:border-[var(--brand-orange)]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label?: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <div className="grid grid-cols-2 gap-1 rounded-md border border-white/10 bg-black/35 p-1 sm:flex">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-[var(--hud-radius-control)] px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] ${
              value === option.value
                ? "bg-[var(--brand-orange)] text-black"
                : "text-zinc-300 hover:bg-white/10"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
