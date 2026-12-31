import "server-only";
import { AI_TIMEOUT_MS, AiUnavailableError, type JsonCall } from "./errors";

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const MODELS = {
  read: () => process.env.GROQ_READ_MODEL || "openai/gpt-oss-120b",
  check: () => process.env.GROQ_CHECK_MODEL || "openai/gpt-oss-20b",
};

/**
 * The only place that talks to Groq. Check every quote in one call, because
 * daily request limits are low. Strict mode needs every schema field in
 * `required` and `additionalProperties: false`. The caller validates the result.
 */
export async function askGroq({ step, instructions, input, schema }: JsonCall): Promise<unknown> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new AiUnavailableError("GROQ_API_KEY is not set");

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELS[step](),
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: input },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "result", strict: true, schema },
        },
      }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (!response.ok) throw new AiUnavailableError(`status ${response.status}`);
    const body = await response.json();
    return JSON.parse(body.choices[0].message.content);
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    throw new AiUnavailableError(error instanceof Error ? error.name : "unknown error");
  }
}
