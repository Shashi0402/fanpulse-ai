import { Router } from "express";
import { chatLimiter } from "../lib/rate-limit.js";
import { sanitizeChatInput, ValidationError } from "../lib/sanitize.js";
import { askConcierge } from "../lib/gemini.js";

const chatRouter = Router();

chatRouter.post("/chat", chatLimiter, async (req, res) => {
  const log = req.log;

  try {
    const { message, language, history } = sanitizeChatInput(
      req.body?.message,
      req.body?.language,
      req.body?.history,
    );

    const { reply, source } = await askConcierge(message, language, history);

    res.json({ reply, language, source });
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    log.error({ err }, "Chat route error");
    res.status(500).json({ error: "Failed to process chat message" });
  }
});

export default chatRouter;
