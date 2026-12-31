import { vi } from "vitest";

/** TESTS ONLY. Pretends to be Groq. Pass a number to answer with that error status. */
export function fakeGroq(answers: { read?: unknown; check?: unknown }) {
  vi.stubEnv("GROQ_API_KEY", "test-read-key");
  vi.stubEnv("GROQ_CHECK_API_KEY", "test-check-key");
  vi.stubEnv("GROQ_READ_MODEL", "read-model");
  vi.stubEnv("GROQ_CHECK_MODEL", "check-model");
  const sent: { step: "read" | "check"; instructions: string; input: string; key: string }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
    const { model, messages } = JSON.parse(init.body as string);
    const step = model === "read-model" ? "read" : "check";
    const key = (init.headers as Record<string, string>).Authorization;
    sent.push({ step, instructions: messages[0].content, input: messages[1].content, key });
    const answer = answers[step];
    if (typeof answer === "number") return Response.json({}, { status: answer });
    return Response.json({ choices: [{ message: { content: JSON.stringify(answer) } }] });
  }));
  return sent;
}

/** One point as AI call 1 would return it. */
export function aiPoint(quoteText: string, extra: Record<string, unknown> = {}) {
  return { kind: "feature", statement: `Wants ${quoteText}`, quoteText, decisionId: null, settled: true, ...extra };
}

/** Call 2 answers "firm" for p1, p2 and so on. */
export function firm(...pointIds: string[]) {
  return { checks: pointIds.map((pointId) => ({ pointId, commitment: "firm", commitsTo: "It" })) };
}
