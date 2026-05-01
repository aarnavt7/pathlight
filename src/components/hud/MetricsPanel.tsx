"use client";

import type { LiveSimState } from "@/lib/pathlight/types";
import { HudPanel, MetricRow } from "./tactical-ui";

function meters(value: number) {
  return `${value.toFixed(value > 10 ? 0 : 1)} m`;
}

function percent(value: number) {
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
}

export function MetricsPanel({ displayed }: { displayed: LiveSimState }) {
  const metrics = displayed.metrics;

  return (
    <HudPanel
      title="Access Metrics"
      subtitle="Proof that Pathlight reduces drift, stress, and route confusion"
      storageKey="pathlight:panel:metrics"
      dataTour="telemetry-panel"
    >
      <MetricRow label="Distance left" value={meters(metrics.distanceRemaining)} />
      <MetricRow label="Route drift" value={meters(metrics.positionError)} />
      <MetricRow label="Travel pace" value={`${metrics.closureRate.toFixed(1)} m/s`} />
      <MetricRow label="Progress" value={percent(metrics.travelProgress)} />
      <MetricRow label="Confidence" value={percent(metrics.confidence)} />
      <MetricRow label="Route clarity" value={percent(metrics.routeClarity)} />
      <MetricRow label="Access score" value={percent(metrics.accessScore)} />
      <MetricRow label="Hazard load" value={metrics.hazardExposure.toFixed(2)} />
      <MetricRow label="Stress load" value={percent(metrics.stressLoad)} />
      <MetricRow label="Landmarks" value={metrics.landmarkCoverage.toFixed(1)} />
      <MetricRow label="Corrections" value={metrics.correctionCount} />
      <MetricRow label="Reroutes" value={metrics.rerouteCount} />
      <MetricRow label="Off-route" value={metrics.offRouteEvents} />
    </HudPanel>
  );
}
