/**
 * Generates radio-style staff alerts from gate occupancy data.
 */

import type { GateStatus } from "./crowd.js";

export type AlertLevel = "info" | "warning" | "critical";

export interface StaffAlert {
  gateId: string;
  gateName: string;
  level: AlertLevel;
  message: string;
}

export function generateAlerts(gates: GateStatus[]): StaffAlert[] {
  const alerts: StaffAlert[] = [];

  for (const gate of gates) {
    if (gate.status === "critical") {
      alerts.push({
        gateId: gate.gateId,
        gateName: gate.gateName,
        level: "critical",
        message: `CRITICAL — ${gate.gateName.toUpperCase()}: ${gate.occupancyPct}% CAPACITY. ACTIVATE OVERFLOW PROTOCOL. REDIRECT FANS TO ADJACENT GATE IMMEDIATELY.`,
      });
    } else if (gate.status === "busy") {
      alerts.push({
        gateId: gate.gateId,
        gateName: gate.gateName,
        level: "warning",
        message: `WARNING — ${gate.gateName.toUpperCase()}: ${gate.occupancyPct}% CAPACITY. INCREASE VOLUNTEER PRESENCE. MONITOR QUEUE LENGTH.`,
      });
    } else if (gate.occupancyPct < 30) {
      alerts.push({
        gateId: gate.gateId,
        gateName: gate.gateName,
        level: "info",
        message: `INFO — ${gate.gateName.toUpperCase()}: LOW TRAFFIC AT ${gate.occupancyPct}%. REDIRECT FANS FOR FASTER ENTRY.`,
      });
    }
  }

  // Sort: critical first, then warning, then info
  const order: AlertLevel[] = ["critical", "warning", "info"];
  alerts.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));

  return alerts;
}
