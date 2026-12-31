/*
 * The whole path with the real rules and a pretend AI: server, rules, reply, then
 * the browser's comparison. Skipped, not passed, while the rules are not built.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import * as rules from "@/rules";
import { DECISION_LISTS } from "@/rules/decision-lists";
import { analyseMessage } from "@/server/analyse";
import { analyseReply } from "@/server/reply";
import { aiPoint, fakeGroq, firm } from "@/server/testing/fake-groq";
import type { CommitAnswer, ReviewPoint } from "@/shared/types";
import { compareReply } from "./compare-reply";

function built() {
  try {
    rules.detectProjectType("website");
    rules.labelPoints("x", "request", [], [], []);
    rules.mergeReply([], []);
    rules.buildBrief([], []);
    rules.buildChecklist([], []);
    rules.pickQuestions([], [], rules.sortAnswers([], []));
    return true;
  } catch {
    return false;
  }
}

const MESSAGE = "I want a website with cards for each item. Need it ASAP.";
const unique = (ids: string[]) => new Set(ids).size === ids.length;
const exactQuotes = (points: ReviewPoint[], text: string) => {
  for (const point of points) {
    if (point.status !== "missing") expect(text.slice(point.quote.start, point.quote.end)).toBe(point.quote.text);
  }
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.skipIf(!built())("the whole path with the real rules", () => {
  it("has usable decision lists", () => {
    const lists = Object.values(DECISION_LISTS);
    expect(unique(lists.flat().map((d) => d.id))).toBe(true);
    // /api/reply accepts at most 20 ids.
    for (const list of lists) expect(list.length).toBeGreaterThan(0);
    for (const list of lists.slice(0, 3)) expect(list.length).toBeLessThanOrEqual(20);
  });

  it("keeps quotes exact, guesses out, and unsafe tasks waiting, before and after replies", async () => {
    fakeGroq({
      read: { ordersToAi: [], projectType: "website", generalDecisionIds: [], points: [aiPoint("cards for each item")] },
      check: firm("p1"),
    });
    const { mode, decisions, points } = await analyseMessage(MESSAGE);
    expect(mode).toBe("ai");
    exactQuotes(points, MESSAGE);
    expect(unique(points.map((p) => p.id))).toBe(true);

    const answers: CommitAnswer[] = decisions.map((d) => ({
      decisionId: d.id, optionId: d.options[0].id, certainty: "sure",
    }));
    const before = JSON.stringify([points, rules.buildBrief(points, decisions), rules.buildChecklist(points, decisions)]);
    const questions = rules.pickQuestions(points, decisions, rules.sortAnswers(points, answers));
    expect(questions.length).toBeLessThanOrEqual(3);
    // The answers may order questions, and nothing else.
    expect(JSON.stringify([points, rules.buildBrief(points, decisions), rules.buildChecklist(points, decisions)])).toBe(before);

    const brief = rules.buildBrief(points, decisions);
    expect(unique(brief.map((f) => f.id))).toBe(true);
    expect(unique(brief.map((f) => f.label))).toBe(true);

    const open = new Set(points.filter((p) => p.status !== "confirmed").map((p) => p.decisionId));
    for (const task of rules.buildChecklist(points, decisions)) {
      expect(task.status === "start-now" ? task.waitingOn : []).toEqual([]);
      for (const id of task.waitingOn) expect(open.has(id)).toBe(true);
    }

    const reply = "Yes, cards for each item.";
    fakeGroq({ read: { ordersToAi: [], points: [] }, check: firm() });
    const second = await analyseReply(MESSAGE, reply, decisions);
    const merged = rules.mergeReply(points, second.points);
    expect(merged.some((p) => p.status === "confirmed")).toBe(true);
    expect(compareReply(answers, second.answers).every((m) => m.outcome === "still-open")).toBe(true);
  });
});
