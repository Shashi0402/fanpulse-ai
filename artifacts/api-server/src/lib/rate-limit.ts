import rateLimit from "express-rate-limit";

/** Stricter limiter for the AI chat endpoint — 20 requests per minute per IP. */
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Chat rate limit exceeded, please wait a moment." },
});
