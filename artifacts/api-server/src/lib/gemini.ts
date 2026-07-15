/**
 * Gemini AI proxy for the stadium concierge chat.
 * Falls back to rule-based mock answers when GEMINI_API_KEY is not set.
 */

import type { ChatTurn } from "./sanitize.js";
import { logger } from "./logger.js";

const GEMINI_MODEL = "gemini-2.0-flash";
const SYSTEM_PROMPT = `You are FanPulse, the official AI concierge for FIFA World Cup 2026 stadium venues.
Your role is to help fans navigate the stadium and have a great experience.
You can answer questions about:
- Gate locations and directions (Gates A–F, VIP, and Accessibility)
- Restrooms and facilities
- Food and beverage locations
- Accessibility services and wheelchair access
- Public transport connections (metro, bus, shuttle)
- First aid and medical stations
- Lost and found
- Match information and schedules
- Stadium rules and prohibited items
- General event safety

Guidelines:
- Always respond in the language specified by the user.
- Be concise, friendly, and helpful — stadium fans are often in a hurry.
- If you don't know a specific detail, give a helpful general answer and suggest asking a volunteer.
- Never make up specific seat numbers or internal codes you don't know.
- Do not discuss topics unrelated to the stadium experience.`;

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  pt: "Portuguese",
  fr: "French",
  ar: "Arabic",
  hi: "Hindi",
  te: "Telugu",
  zh: "Chinese (Simplified)",
};

/** Rule-based fallback responses for common stadium questions. */
const MOCK_RESPONSES: Record<string, string> = {
  restroom:
    "Restrooms are located near every gate and at each concourse level. Follow the blue signs marked 'WC' / 'Restrooms'.",
  toilet:
    "Restrooms are located near every gate and at each concourse level. Follow the blue signs marked 'WC' / 'Restrooms'.",
  gate: "Gates A & D are on the North/South ends, Gates B, C, E, F on the East/West sides. The VIP gate is on the West lower level. Accessibility gate (ACC) is on the East ground level.",
  navigation:
    "Use the color-coded signs throughout the stadium. Volunteers in orange vests are stationed at every junction to help.",
  accessible:
    "Accessibility services are available at Gate ACC (East ground level). Wheelchair lending, accessible seating, and companion services are available — speak to any volunteer.",
  wheelchair:
    "Wheelchair access is available at Gate ACC on the East ground level. We also have designated accessible seating in all stands.",
  transport:
    "The stadium is served by Metro Line 2 (Stadium stop), direct shuttle buses from the Fan Zone, and park-and-ride services. Taxis and rideshares drop off at the North plaza.",
  metro:
    "Take Metro Line 2 to the 'Stadium' station — it's a 3-minute walk to Gate A. Trains run every 5 minutes on match days.",
  food: "Food stalls are on every concourse level. Look for green banners for local cuisine, blue for international options. Halal and vegetarian options are marked with symbols.",
  medical:
    "First aid stations are at Gates A, D, and the VIP level. In an emergency, find any volunteer or call the stadium emergency number displayed on screens.",
  lost: "Lost & Found is located at the information desk near Gate A. If you lose someone, meet at the designated meeting points marked with orange flags.",
  help: "I'm FanPulse, your stadium AI concierge! I can help with navigation, gate information, restrooms, transport, food, and accessibility. What do you need?",
};

function getMockResponse(message: string, language: string): string {
  const lower = message.toLowerCase();
  for (const [keyword, response] of Object.entries(MOCK_RESPONSES)) {
    if (lower.includes(keyword)) {
      return `[Demo mode — ${LANGUAGE_NAMES[language] ?? language} reply] ${response}`;
    }
  }
  return `[Demo mode — ${LANGUAGE_NAMES[language] ?? language} reply] I'm your FanPulse stadium concierge. I can help with navigation, restrooms, transport, food, and accessibility. Please ask me about any of these topics!`;
}

export interface GeminiReply {
  reply: string;
  source: "gemini" | "mock";
}

export async function askConcierge(
  message: string,
  language: string,
  history: ChatTurn[],
): Promise<GeminiReply> {
  const apiKey = process.env["GEMINI_API_KEY"];

  if (!apiKey) {
    logger.info("GEMINI_API_KEY not set — using mock fallback");
    return { reply: getMockResponse(message, language), source: "mock" };
  }

  const langName = LANGUAGE_NAMES[language] ?? language;

  // Build contents array for Gemini
  const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

  for (const turn of history) {
    contents.push({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    });
  }

  contents.push({
    role: "user",
    parts: [
      {
        text: `Please respond in ${langName}.\n\n${message}`,
      },
    ],
  });

  const baseUrl =
    process.env["AI_INTEGRATIONS_GEMINI_BASE_URL"] ??
    "https://generativelanguage.googleapis.com/v1beta";

  const url = `${baseUrl}/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  // Prepend system context as the first exchange so it works on all API versions
  // even if systemInstruction isn't supported by this key/model combination.
  const contentsWithSystem = [
    { role: "user", parts: [{ text: `SYSTEM: ${SYSTEM_PROMPT}\n\nRespond only with "Understood. I am ready to assist fans at the FIFA World Cup 2026 stadium."` }] },
    { role: "model", parts: [{ text: "Understood. I am ready to assist fans at the FIFA World Cup 2026 stadium." }] },
    ...contents,
  ];

  const body = {
    contents: contentsWithSystem,
    generationConfig: {
      maxOutputTokens: 400,
      temperature: 0.7,
    },
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      let errBody: unknown;
      try { errBody = await response.json(); } catch { errBody = null; }
      logger.error({ status: response.status, body: errBody }, "Gemini API error");
      return { reply: getMockResponse(message, language), source: "mock" };
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";

    if (!text) {
      return { reply: getMockResponse(message, language), source: "mock" };
    }

    return { reply: text, source: "gemini" };
  } catch (err) {
    logger.error({ err }, "Gemini request failed — falling back to mock");
    return { reply: getMockResponse(message, language), source: "mock" };
  }
}
