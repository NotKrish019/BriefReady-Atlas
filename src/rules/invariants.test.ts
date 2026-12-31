import { describe, expect, it } from "vitest";
import type { CommitAnswer, MatchedPoint, PointKind, QuoteCheck, ReviewPoint, Source } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildBrief, buildChecklist, labelPoints, mergeReply, pickQuestions, sortAnswers } from "./index";

/** A small random generator with a fixed seed, so a failure can be repeated. */
function random(seed: number) {
  let state = seed;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  return { chance: (p: number) => next() < p, pick: <T>(items: T[]): T => items[Math.floor(next() * items.length)] };
}

const WORDS = "we need a modern website with photos order form pages by friday nice logo menu text app budget 5 the 20th ₹500 thanks".split(" ");
const KINDS: PointKind[] = ["goal", "deliverable", "feature", "constraint", "date", "responsibility"];

describe("the rules hold for 2,000 random reviews", () => {
  it("never breaks a rule in SPEC.md", () => {
    for (let seed = 1; seed <= 2000; seed++) {
      const r = random(seed);
      const decisions = r.pick(Object.values(DECISION_LISTS));
      const read = (source: Source) => {
        const words = Array.from({ length: 12 }, () => r.pick(WORDS));
        const text = words.join(" ");
        const points = Array.from({ length: 6 }, (_, i): MatchedPoint => {
          const word = r.pick(words);
          const start = text.indexOf(word);
          const invented = r.chance(0.2);
          return {
            id: r.chance(0.1) ? "p1" : `p${i}`, kind: r.pick(KINDS), statement: `Says ${word}`, settled: r.chance(0.7),
            decisionId: r.chance(0.6) ? r.pick(decisions).id : null,
            quote: { text: invented ? "invented" : word, source, start, end: start + word.length },
          };
        });
        const checks = points.flatMap((p): QuoteCheck[] =>
          r.chance(0.8) ? [{ pointId: p.id, commitment: r.pick(["firm", "firm", "vague", "none"]), commitsTo: "" }] : []);
        return { text, points, checks, labels: labelPoints(text, source, points, checks, decisions) };
      };
      const request = read("request");
      const reply = read("reply");
      const texts = { request: request.text, reply: reply.text };

      for (const { points, checks, labels } of [request, reply]) {
        for (const p of labels) {
          if (p.status !== "confirmed") continue;
          // Rule 1 and 3: both AI calls agreed on this exact quote.
          expect(points.some((m) => m.settled && m.quote.start === p.quote.start && m.statement === p.statement
            && checks.some((c) => c.pointId === m.id && c.commitment === "firm")), `seed ${seed}`).toBe(true);
        }
        // Every decision gets an answer, even if it is Missing.
        expect(decisions.every((d) => labels.some((p) => p.decisionId === d.id)), `seed ${seed}`).toBe(true);
      }

      const answers = decisions.map((d): CommitAnswer => (
        { decisionId: d.id, optionId: d.options[0].id, certainty: r.pick(["sure", "guessing"]) }));
      for (const review of [request.labels, mergeReply(request.labels, reply.labels)]) checkReview(review, texts, seed);

      function checkReview(review: ReviewPoint[], clientTexts: Record<Source, string>, id: number) {
        const open = new Set(decisions.filter((d) => {
          const own = review.filter((p) => p.decisionId === d.id);
          return own.length === 0 || own.some((p) => p.status !== "confirmed");
        }).map((d) => d.id));
        expect(new Set(review.map((p) => p.id)).size, `seed ${id}`).toBe(review.length);
        for (const p of review) {
          if (p.status !== "missing") expect(clientTexts[p.quote.source].slice(p.quote.start, p.quote.end)).toBe(p.quote.text);
        }

        const brief = buildBrief(review, decisions);
        expect(new Set(brief.map((f) => f.id)).size, `seed ${id}`).toBe(brief.length);
        expect(new Set(brief.filter((f) => f.value === null).map((f) => f.id)), `seed ${id}`).toEqual(open);

        const questions = pickQuestions(review, decisions, sortAnswers(review, answers));
        expect(questions.length).toBe(Math.min(3, open.size));
        for (const q of questions) expect(open.has(q.decisionId), `seed ${id}`).toBe(true);
        const blind = questions.map((q) => q.isBlindSpot);
        expect(blind).toEqual([...blind].sort((a, b) => Number(b) - Number(a)));

        for (const task of buildChecklist(review, decisions)) {
          expect(task.status === "wait", `seed ${id}`).toBe(task.waitingOn.length > 0);
          for (const waiting of task.waitingOn) expect(open.has(waiting), `seed ${id}`).toBe(true);
        }
      }
    }
  }, 20_000); // A busy laptop can need more than the usual 5 seconds.
});
