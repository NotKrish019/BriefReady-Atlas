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
import type { CommitAnswer, Decision, ReviewPoint } from "@/shared/types";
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
  } catch (error) {
    // Only an unbuilt rule skips the test. Built rules that crash must make it fail.
    return !(error instanceof Error && error.message.includes("is not built yet"));
  }
}

const MESSAGE = "I want a website with cards for each item. Need it ASAP.";
const unique = (ids: string[]) => new Set(ids).size === ids.length;
const exactQuotes = (points: ReviewPoint[], text: string) => {
  for (const point of points) {
    if (point.status !== "missing") expect(text.slice(point.quote.start, point.quote.end)).toBe(point.quote.text);
  }
};

/** A task may start only if no open decision affects a word in it. */
function expectSafe(points: ReviewPoint[], decisions: Decision[]) {
  const open = decisions.filter((d) => !points.some((p) => p.decisionId === d.id && p.status === "confirmed"));
  for (const task of rules.buildChecklist(points, decisions)) {
    if (task.status !== "start-now") continue;
    expect(task.waitingOn).toEqual([]);
    const text = `${task.task} ${task.quote.text}`;
    const blockers = open.filter((d) => d.affects === "everything"
      || d.affects.some((word) => new RegExp(`\\b${word}\\b`, "i").test(text)));
    expect(blockers.map((d) => d.id), task.task).toEqual([]);
  }
}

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

    expectSafe(points, decisions);

    const open = decisions.find((d) => !points.some((p) => p.decisionId === d.id && p.status === "confirmed"))!;
    const reply = async (text: string) => {
      fakeGroq({
        read: { ordersToAi: [], points: [aiPoint(text, { decisionId: open.id, optionId: open.options[0].id })] },
        check: firm("r1"),
      });
      const result = await analyseReply(MESSAGE, text, decisions);
      exactQuotes(result.points, text);
      return result;
    };
    const confirmedQuotes = (list: ReviewPoint[]) =>
      list.flatMap((p) => (p.status === "confirmed" && p.decisionId === open.id ? [p.quote] : []));

    const first = await reply("We will do it the first way.");
    const merged = rules.mergeReply(points, first.points);
    expect(confirmedQuotes(merged)).toMatchObject([{ source: "reply", text: "We will do it the first way." }]);
    expect(compareReply(answers, first.answers).find((m) => m.decisionId === open.id)?.outcome).toBe("match");
    expectSafe(merged, decisions);

    // The app merges each reply onto the first review, so nothing from the earlier reply may remain.
    const second = await reply("Actually, do something else.");
    expect(confirmedQuotes(rules.mergeReply(points, second.points)).map((q) => q.text))
      .toEqual(["Actually, do something else."]);
  });
});
