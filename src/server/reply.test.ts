import { afterEach, describe, expect, it, vi } from "vitest";
import { SAMPLE_MESSAGE, SAMPLE_REPLY, SAMPLE_REPLY_RESULT } from "@/shared/sample";
import { analyseReply } from "./reply";
import { aiPoint, fakeGroq, firm } from "./testing/fake-groq";
import { findDecisions } from "./testing/stand-in-lists";

vi.mock("@/rules", () => import("./testing/stand-in-rules"));
vi.mock("@/rules/decision-lists", () => import("./testing/stand-in-lists"));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const decisions = findDecisions(["ordering", "photo-supplier", "deadline"]);
const run = (reply = SAMPLE_REPLY) => analyseReply(SAMPLE_MESSAGE, reply, decisions);
const answer = (quoteText: string, decisionId: string | null, optionId: string | null, extra = {}) =>
  aiPoint(quoteText, { decisionId, optionId, ...extra });

it("returns answers like the sample reply", async () => {
  fakeGroq({
    read: { points: [
      answer("just send us an enquiry", "ordering", "enquiry"),
      answer("Can you arrange the photos?", "photo-supplier", "builder"),
      answer("No fixed date", "deadline", "flexible"),
    ] },
    check: firm("r1", "r2", "r3"),
  });
  const result = await run();
  const essentials = (list: typeof result.answers) => list.map(({ decisionId, optionId, quote }) => ({ decisionId, optionId, quote }));
  expect(result.mode).toBe("ai");
  expect(essentials(result.answers)).toEqual(essentials(SAMPLE_REPLY_RESULT.answers));
  expect(result.points.every((point) => point.status === "confirmed" && point.quote.source === "reply")).toBe(true);
});

it("keeps an answer that fits none of our options, with no option chosen", async () => {
  fakeGroq({ read: { points: [answer("just send us an enquiry", "ordering", "by-post")] }, check: firm("r1") });
  expect((await run()).answers).toMatchObject([{ decisionId: "ordering", optionId: null }]);
});

it("does not count a vague reply as an answer", async () => {
  fakeGroq({
    read: { points: [answer("Maybe online", "ordering", "pay-online", { settled: false })] },
    check: { checks: [{ pointId: "r1", commitment: "vague", commitsTo: "" }] },
  });
  const result = await run("Maybe online");
  expect(result.answers).toEqual([]);
  expect(result.points.find((point) => point.decisionId === "ordering")?.status).toBe("unclear");
});

it("does not count words from the first message as a reply", async () => {
  fakeGroq({ read: { points: [answer("a customisable cake form", "ordering", "enquiry")] }, check: firm("r1") });
  expect((await run()).answers).toEqual([]);
});

it("chooses no option when the client gives two different answers", async () => {
  fakeGroq({
    read: { points: [answer("Send an enquiry", "ordering", "enquiry"), answer("pay online", "ordering", "pay-online")] },
    check: firm("r1", "r2"),
  });
  expect((await run("Send an enquiry. Also pay online.")).answers).toMatchObject([{ decisionId: "ordering", optionId: null }]);
});

it("chooses no option when one sentence is read as two different answers", async () => {
  const both = "Enquiry or pay online, both are fine";
  fakeGroq({ read: { points: [answer(both, "ordering", "enquiry"), answer(both, "ordering", "pay-online")] }, check: firm("r1", "r2") });
  expect((await run(both)).answers).toMatchObject([{ decisionId: "ordering", optionId: null }]);
});

it("hides private details in both texts", async () => {
  const sent = fakeGroq({ read: { points: [] } });
  await analyseReply("Mail a@b.com", "Call 98765 43210", decisions);
  expect(sent[0].input).not.toMatch(/a@b|98765/);
});

describe("without the AI", () => {
  it.each([
    ["call 1", { read: 500 }],
    ["call 2", { read: { points: [answer("No fixed date", "deadline", "flexible")] }, check: 429 }],
  ])("returns no answers when %s fails", async (_case, answers) => {
    fakeGroq(answers);
    const result = await run();
    expect(result).toMatchObject({ mode: "rules-only", answers: [] });
    expect(result.points.some((point) => point.status === "confirmed")).toBe(false);
  });
});
