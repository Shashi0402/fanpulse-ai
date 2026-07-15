/**
 * Input sanitization helpers for chat messages.
 */

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_TURNS = 6;

export type AllowedRole = "user" | "assistant";

export interface ChatTurn {
  role: AllowedRole;
  content: string;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/** Strip control characters except newline/tab from a string. */
export function stripControlChars(input: string): string {
  // Allow \n (0x0A), \r (0x0D), \t (0x09) — strip everything else in C0/C1 range
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "");
}

/**
 * Validate and sanitize a chat message and optional history.
 * Throws ValidationError if any field is invalid.
 */
export function sanitizeChatInput(
  message: unknown,
  language: unknown,
  history: unknown,
): { message: string; language: string; history: ChatTurn[] } {
  if (typeof message !== "string" || message.trim().length === 0) {
    throw new ValidationError("message must be a non-empty string");
  }

  const cleaned = stripControlChars(message).trim();

  if (cleaned.length === 0) {
    throw new ValidationError("message must not be empty after sanitization");
  }

  if (cleaned.length > MAX_MESSAGE_LENGTH) {
    throw new ValidationError(
      `message must not exceed ${MAX_MESSAGE_LENGTH} characters`,
    );
  }

  const ALLOWED_LANGS = ["en", "es", "pt", "fr", "ar", "hi", "te", "zh"];
  if (typeof language !== "string" || !ALLOWED_LANGS.includes(language)) {
    throw new ValidationError(`language must be one of: ${ALLOWED_LANGS.join(", ")}`);
  }

  const safeHistory: ChatTurn[] = [];
  if (history !== undefined && history !== null) {
    if (!Array.isArray(history)) {
      throw new ValidationError("history must be an array");
    }
    const trimmed = history.slice(-MAX_HISTORY_TURNS);
    for (const turn of trimmed) {
      if (
        typeof turn !== "object" ||
        turn === null ||
        (turn.role !== "user" && turn.role !== "assistant") ||
        typeof turn.content !== "string"
      ) {
        throw new ValidationError(
          "each history turn must have role ('user'|'assistant') and string content",
        );
      }
      safeHistory.push({
        role: turn.role as AllowedRole,
        content: stripControlChars(String(turn.content)).slice(0, 1000),
      });
    }
  }

  return { message: cleaned, language, history: safeHistory };
}
