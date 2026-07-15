import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import chatRouter from "./chat.js";
import crowdRouter from "./crowd.js";
import alertsRouter from "./alerts.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(crowdRouter);
router.use(alertsRouter);

export default router;
