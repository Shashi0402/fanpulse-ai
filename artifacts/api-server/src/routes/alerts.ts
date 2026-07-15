import { Router } from "express";
import { generateCrowdData } from "../lib/crowd.js";
import { generateAlerts } from "../lib/alerts.js";

const alertsRouter = Router();

alertsRouter.get("/alerts", (_req, res) => {
  const gates = generateCrowdData();
  const alerts = generateAlerts(gates);
  res.json({
    alerts,
    generatedAt: new Date().toISOString(),
  });
});

export default alertsRouter;
