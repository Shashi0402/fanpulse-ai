import { describe, it, expect } from "vitest";
import {
  generateCrowdData,
  occupancyToStatus,
} from "../lib/crowd.js";

describe("occupancyToStatus", () => {
  it("returns normal for pct < 60", () => {
    expect(occupancyToStatus(0)).toBe("normal");
    expect(occupancyToStatus(59)).toBe("normal");
  });

  it("returns busy for pct 60–79", () => {
    expect(occupancyToStatus(60)).toBe("busy");
    expect(occupancyToStatus(79)).toBe("busy");
  });

  it("returns critical for pct >= 80", () => {
    expect(occupancyToStatus(80)).toBe("critical");
    expect(occupancyToStatus(100)).toBe("critical");
  });
});

describe("generateCrowdData", () => {
  it("returns 8 gates", () => {
    const data = generateCrowdData();
    expect(data).toHaveLength(8);
  });

  it("each gate has required fields", () => {
    const data = generateCrowdData();
    for (const gate of data) {
      expect(gate.gateId).toBeTruthy();
      expect(gate.gateName).toBeTruthy();
      expect(gate.occupancyPct).toBeGreaterThanOrEqual(0);
      expect(gate.occupancyPct).toBeLessThanOrEqual(100);
      expect(["normal", "busy", "critical"]).toContain(gate.status);
      expect(gate.lastUpdated).toBeTruthy();
    }
  });

  it("status matches occupancyPct", () => {
    const data = generateCrowdData();
    for (const gate of data) {
      expect(gate.status).toBe(occupancyToStatus(gate.occupancyPct));
    }
  });

  it("is deterministic for the same seed (same 30-second window)", () => {
    const now = 1_700_000_000_000;
    const a = generateCrowdData(now);
    const b = generateCrowdData(now + 1000); // +1s, same seed window
    // lastUpdated reflects the exact nowMs so it differs — compare seed-driven fields only
    const strip = (g: ReturnType<typeof generateCrowdData>[0]) => ({
      gateId: g.gateId,
      occupancyPct: g.occupancyPct,
      status: g.status,
    });
    expect(a.map(strip)).toEqual(b.map(strip));
  });

  it("differs across seed windows", () => {
    const first = generateCrowdData(0);
    const second = generateCrowdData(30_001); // different seed
    // Very unlikely all occupancies are identical across seeds
    const allSame = first.every(
      (g, i) => g.occupancyPct === second[i]?.occupancyPct,
    );
    expect(allSame).toBe(false);
  });

  it("VIP gate occupancy is generally lower than average", () => {
    const data = generateCrowdData(42_000_000);
    const vip = data.find((g) => g.gateId === "VIP");
    const avg =
      data.reduce((sum, g) => sum + g.occupancyPct, 0) / data.length;
    expect(vip!.occupancyPct).toBeLessThan(avg + 10);
  });
});
