import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_MESSAGE_LENGTH } from "@/shared/limits";
import { SAMPLE_MESSAGE, SAMPLE_REPLY } from "@/shared/sample";
import { aiPoint, fakeGroq, firm } from "@/server/testing/fake-groq";

const labelPoints = vi.hoisted(() => vi.fn());
vi.mock("@/rules", async () => {
  const rules = await import("@/server/testing/stand-in-rules");
  labelPoints.mockImplementation(rules.labelPoints);
  return { ...rules, labelPoints };
});
vi.mock("@/rules/decision-lists", () => import("@/server/testing/stand-in-lists"));

const logs = ["log", "info", "warn", "error"] as const;
const logged = () => JSON.stringify(logs.flatMap((name) => vi.mocked(console[name]).mock.calls));

beforeEach(() => {
  vi.resetModules();
  for (const name of logs) vi.spyOn(console, name).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function post(path: "analyse" | "reply", body: unknown, visitor = "1.1.1.1") {
  const { POST } = path === "analyse" ? await import("./analyse/route") : await import("./reply/route");
  return POST(new Request(`http://localhost/api/${path}`, {
    method: "POST",
    headers: { "x-forwarded-for": visitor },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
}
const replyBody = { message: SAMPLE_MESSAGE, reply: SAMPLE_REPLY, decisionIds: ["ordering", "deadline"] };

describe("POST /api/analyse", () => {
  it("returns a review", async () => {
    fakeGroq({ read: { projectType: "website", generalDecisionIds: [], points: [aiPoint("modern")] }, check: firm("p1") });
    const response = await post("analyse", { message: SAMPLE_MESSAGE });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ mode: "ai", projectType: "website" });
  });

  it.each([
    ["broken JSON", "{oops", 400],
    ["a list", [], 400],
    ["no message", {}, 400],
    ["a message that is not text", { message: 5 }, 400],
    ["only spaces", { message: "  " }, 400],
    ["a message that is too long", { message: "a".repeat(MAX_MESSAGE_LENGTH + 1) }, 413],
    ["a huge body", { message: "a", extra: "b".repeat(200_000) }, 413],
  ])("refuses %s without calling the AI", async (_case, body, status) => {
    const sent = fakeGroq({});
    const response = await post("analyse", body);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: expect.any(String) });
    expect(sent).toHaveLength(0);
  });

  it("accepts a message at the exact limit", async () => {
    fakeGroq({ read: 500 });
    expect((await post("analyse", { message: "a".repeat(MAX_MESSAGE_LENGTH) })).status).toBe(200);
  });
});

describe("POST /api/reply", () => {
  it("returns a review of the reply", async () => {
    fakeGroq({ read: { points: [aiPoint("No fixed date", { decisionId: "deadline", optionId: "flexible" })] }, check: firm("r1") });
    const response = await post("reply", replyBody);
    expect(await response.json()).toMatchObject({ mode: "ai", answers: [{ decisionId: "deadline", optionId: "flexible" }] });
  });

  it.each([
    ["no reply", { ...replyBody, reply: "" }, 400],
    ["ids that are not a list", { ...replyBody, decisionIds: "ordering" }, 400],
    ["ids that are not text", { ...replyBody, decisionIds: [1] }, 400],
    ["only unknown ids", { ...replyBody, decisionIds: ["invented"] }, 400],
    ["too many ids", { ...replyBody, decisionIds: Array(21).fill("ordering") }, 400],
    ["a reply that is too long", { ...replyBody, reply: "a".repeat(MAX_MESSAGE_LENGTH + 1) }, 413],
  ])("refuses %s", async (_case, body, status) => {
    const sent = fakeGroq({});
    expect((await post("reply", body)).status).toBe(status);
    expect(sent).toHaveLength(0);
  });

  it("ignores the freelancer's answers if someone sends them", async () => {
    const sent = fakeGroq({ read: { points: [] } });
    await post("reply", { ...replyBody, answers: [{ optionId: "FREELANCER-GUESS" }] });
    expect(JSON.stringify(sent)).not.toContain("FREELANCER-GUESS");
  });
});

describe("limits and logs", () => {
  it("shares one limit per visitor across both routes, and answers 429 after it", async () => {
    fakeGroq({ read: 500 });
    for (let i = 0; i < 20; i++) expect((await post(i % 2 ? "reply" : "analyse", i % 2 ? replyBody : { message: "hi" })).status).toBe(200);
    const blocked = await post("analyse", { message: "hi" });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect((await post("analyse", { message: "hi" }, "2.2.2.2")).status).toBe(200);
  });

  it("hides our own mistakes from the user instead of calling them a rules-only review", async () => {
    fakeGroq({ read: 500 });
    labelPoints.mockImplementationOnce(() => { throw new Error("broken near: SECRET TEXT"); });
    const response = await post("analyse", { message: "SECRET TEXT" });
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toMatch(/SECRET|broken/);
    expect(logged()).not.toContain("SECRET");
  });

  it("never logs a message, quote or key, whatever goes wrong", async () => {
    for (const answers of [{ read: 401 }, { read: { points: "SECRET" } }]) {
      fakeGroq(answers);
      await post("analyse", { message: "SECRET website" });
      await post("reply", { ...replyBody, reply: "SECRET" });
    }
    await post("analyse", "{ SECRET");
    expect(logged()).not.toMatch(/SECRET|test-read-key|test-check-key/);
    expect(logged()).toContain("status 401");
  });
});
