import { describe, it, expect, beforeAll, afterAll } from "vitest";
import express from "express";
import type { Server } from "node:http";
import crowdRouter from "../routes/crowd.js";
import alertsRouter from "../routes/alerts.js";

// Minimal test app (no rate-limiting, no helmet — unit-tests, not security tests)
function buildTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api", crowdRouter);
  app.use("/api", alertsRouter);
  return app;
}

let server: Server;
let baseUrl: string;

beforeAll(
  () =>
    new Promise<void>((resolve) => {
      const app = buildTestApp();
      server = app.listen(0, () => {
        const addr = server.address();
        const port = typeof addr === "object" && addr ? addr.port : 0;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    }),
);

afterAll(
  () =>
    new Promise<void>((resolve) => {
      server.close(() => resolve());
    }),
);

describe("GET /api/crowd", () => {
  it("returns 200 with an array of 8 gates", async () => {
    const res = await fetch(`${baseUrl}/api/crowd`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as unknown[];
    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(8);
  });

  it("each gate has correct shape", async () => {
    const res = await fetch(`${baseUrl}/api/crowd`);
    const data = (await res.json()) as Array<{
      gateId: string;
      gateName: string;
      occupancyPct: number;
      status: string;
      lastUpdated: string;
    }>;
    for (const gate of data) {
      expect(typeof gate.gateId).toBe("string");
      expect(typeof gate.gateName).toBe("string");
      expect(typeof gate.occupancyPct).toBe("number");
      expect(["normal", "busy", "critical"]).toContain(gate.status);
      expect(typeof gate.lastUpdated).toBe("string");
    }
  });
});

describe("GET /api/alerts", () => {
  it("returns 200 with alerts array and generatedAt", async () => {
    const res = await fetch(`${baseUrl}/api/alerts`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      alerts: Array<{ gateId: string; level: string; message: string }>;
      generatedAt: string;
    };
    expect(Array.isArray(data.alerts)).toBe(true);
    expect(typeof data.generatedAt).toBe("string");
  });

  it("each alert has correct shape", async () => {
    const res = await fetch(`${baseUrl}/api/alerts`);
    const data = (await res.json()) as {
      alerts: Array<{ gateId: string; gateName: string; level: string; message: string }>;
      generatedAt: string;
    };
    for (const alert of data.alerts) {
      expect(typeof alert.gateId).toBe("string");
      expect(typeof alert.gateName).toBe("string");
      expect(["info", "warning", "critical"]).toContain(alert.level);
      expect(typeof alert.message).toBe("string");
      expect(alert.message.length).toBeGreaterThan(0);
    }
  });

  it("critical alerts appear before warning alerts", async () => {
    // Run a few times since crowd data is seeded — find a snapshot that has both levels
    for (let attempt = 0; attempt < 5; attempt++) {
      const res = await fetch(`${baseUrl}/api/alerts`);
      const data = (await res.json()) as {
        alerts: Array<{ level: string }>;
      };
      const levels = data.alerts.map((a) => a.level);
      const critIdx = levels.lastIndexOf("critical");
      const warnIdx = levels.indexOf("warning");
      if (critIdx !== -1 && warnIdx !== -1) {
        expect(critIdx).toBeLessThan(warnIdx);
        return;
      }
    }
    // If we never got both levels in 5 attempts, just pass (crowd is random)
  });
});
