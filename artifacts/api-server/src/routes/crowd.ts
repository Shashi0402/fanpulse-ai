import { Router } from "express";
import { generateCrowdData } from "../lib/crowd.js";

const crowdRouter = Router();

crowdRouter.get("/crowd", (_req, res) => {
  const data = generateCrowdData();
  res.json(data);
});

export default crowdRouter;
