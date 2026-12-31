import { afterEach, expect, it, vi } from "vitest";
import type { MatchedPoint } from "@/shared/types";
import { fakeGroq, firm } from "../testing/fake-groq";
import { checkQuotes } from "./check";
import { AiUnavailableError } from "./errors";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const original = "Call 9876543210 about a cake form";
const masked = "Call ********** about a cake form";
const point = (id: string, start: number, end: number): MatchedPoint => ({
  id, kind: "feature", statement: "SECRET STATEMENT", decisionId: "ordering", settled: true,
  quote: { text: original.slice(start, end), source: "request", start, end },
});
const points = [point("p1", 0, 21), point("p2", 22, 33)];

it("sends every quote in one request, hidden details still hidden, without call 1's opinion", async () => {
  const sent = fakeGroq({ check: firm("p1", "p2") });
  await expect(checkQuotes(points, masked)).resolves.toHaveLength(2);
  expect(sent).toHaveLength(1);
  expect(JSON.parse(sent[0].input)).toEqual([
    { pointId: "p1", quote: "Call ********** about" }, { pointId: "p2", quote: "a cake form" },
  ]);
  expect(sent[0].instructions + sent[0].input).not.toMatch(/SECRET STATEMENT|9876543210|ordering/);
});

it("does not call the AI when there is nothing to check", async () => {
  const sent = fakeGroq({});
  await expect(checkQuotes([], masked)).resolves.toEqual([]);
  expect(sent).toHaveLength(0);
});

it("drops unknown points and wrong answers", async () => {
  fakeGroq({ check: { checks: [
    { pointId: "p9", commitment: "firm", commitsTo: "It" }, { pointId: "p1", commitment: "totally", commitsTo: "It" },
    "text", { pointId: "p2", commitment: "vague", commitsTo: "It" },
  ] } });
  expect(await checkQuotes(points, masked)).toEqual([{ pointId: "p2", commitment: "vague", commitsTo: "It" }]);
});

it("trusts neither answer when it answers twice about one point", async () => {
  fakeGroq({ check: { checks: [...firm("p1").checks, { pointId: "p1", commitment: "none", commitsTo: "" }, ...firm("p2").checks] } });
  expect((await checkQuotes(points, masked)).map((check) => check.pointId)).toEqual(["p2"]);
});

it.each([null, {}, { checks: "none" }])("treats a useless answer as the AI being unavailable: %j", async (answer) => {
  fakeGroq({ check: answer });
  await expect(checkQuotes(points, masked)).rejects.toThrow(AiUnavailableError);
});
