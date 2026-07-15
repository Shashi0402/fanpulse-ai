/**
 * Crowd simulation — generates deterministic-ish but time-varying gate
 * occupancy data for FIFA World Cup 2026 stadium gates.
 */

export type GateStatusLevel = "normal" | "busy" | "critical";

export interface GateStatus {
  gateId: string;
  gateName: string;
  occupancyPct: number;
  status: GateStatusLevel;
  lastUpdated: string;
}

const GATES = [
  { gateId: "A", gateName: "Gate A — North Stand" },
  { gateId: "B", gateName: "Gate B — East Lower" },
  { gateId: "C", gateName: "Gate C — East Upper" },
  { gateId: "D", gateName: "Gate D — South Stand" },
  { gateId: "E", gateName: "Gate E — West Lower" },
  { gateId: "F", gateName: "Gate F — West Upper" },
  { gateId: "VIP", gateName: "Gate VIP — Club Level" },
  { gateId: "ACC", gateName: "Gate ACC — Accessibility" },
];

/** Simple seeded pseudo-random number generator (mulberry32). */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Convert occupancy percentage to a status level. */
export function occupancyToStatus(pct: number): GateStatusLevel {
  if (pct >= 80) return "critical";
  if (pct >= 60) return "busy";
  return "normal";
}

/**
 * Generate simulated crowd data.
 * Uses current minute as a seed so values change each minute but are
 * consistent within the same minute (useful for testing).
 */
export function generateCrowdData(nowMs: number = Date.now()): GateStatus[] {
  // Seed changes every 30 seconds
  const seed = Math.floor(nowMs / 30_000);
  const rand = mulberry32(seed);
  const lastUpdated = new Date(nowMs).toISOString();

  return GATES.map((gate) => {
    // Base occupancy 40–95%, weighted toward the busier range during match time
    const base = 40 + rand() * 55;
    // VIP gate is usually calmer; accessibility gate is intentionally kept lower
    const modifier =
      gate.gateId === "VIP"
        ? -15
        : gate.gateId === "ACC"
          ? -20
          : 0;
    const occupancyPct = Math.round(
      Math.max(5, Math.min(100, base + modifier)),
    );
    return {
      gateId: gate.gateId,
      gateName: gate.gateName,
      occupancyPct,
      status: occupancyToStatus(occupancyPct),
      lastUpdated,
    };
  });
}
