import { describe, expect, expectTypeOf, it } from "vitest";
import { MAX_QUESTIONS } from "@/shared/limits";
import {
  SAMPLE_ANALYSIS, SAMPLE_BRIEF, SAMPLE_CHECKLIST, SAMPLE_COMMIT_ANSWERS, SAMPLE_MESSAGE,
  SAMPLE_QUESTIONS, SAMPLE_REPLY, SAMPLE_REPLY_RESULT,
} from "@/shared/sample";
import type {
  CommitAnswer, Decision, MatchedPoint, Quote, QuoteCheck, ReviewPoint, Source,
} from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import {
  buildBrief, buildChecklist, labelPoints, mergeReply, pickQuestions, sortAnswers,
} from "./index";

// ---- helpers ----

function quoteIn(text: string, part: string, source: Source = "request"): Quote {
  const start = text.indexOf(part);
  if (start < 0) throw new Error(`Not in text: ${part}`);
  return { text: part, source, start, end: start + part.length };
}

function decision(id: string, extra: Partial<Decision> = {}): Decision {
  return {
    id, category: "scope", label: id, commitQuestion: `${id}?`, clientQuestion: `Ask ${id}?`,
    options: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
    keywords: [], affects: [], impact: 2, ...extra,
  };
}

function matched(text: string, part: string, extra: Partial<MatchedPoint> = {}): MatchedPoint {
  return {
    id: "p1", kind: "feature", statement: part, decisionId: null, settled: true,
    quote: quoteIn(text, part), ...extra,
  };
}

const check = (pointId: string, commitment: QuoteCheck["commitment"]): QuoteCheck =>
  ({ pointId, commitment, commitsTo: "" });

function confirmed(id: string, statement: string, decisionId: string | null = null, source: Source = "request"): ReviewPoint {
  return {
    id, label: id, decisionId, status: "confirmed", kind: "feature", statement,
    quote: { text: statement, source, start: 0, end: statement.length },
  };
}
function unclear(id: string, decisionId: string | null, source: Source = "request"): ReviewPoint {
  return {
    id, label: id, decisionId, status: "unclear", kind: "feature", reason: "?",
    quote: { text: "x", source, start: 0, end: 1 },
  };
}
const missing = (id: string, decisionId: string): ReviewPoint =>
  ({ id, label: id, decisionId, status: "missing", category: "scope" });

/** Any attempt to change an input throws, so this also proves the rules are pure. */
function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// ---- tests ----

describe("labelPoints", () => {
  const text = "Please add an order form. We open on 5 March.";
  const ordering = decision("ordering", { keywords: ["order", "checkout"] });

  it("confirms only when call 1 says settled and call 2 says firm", () => {
    const [point] = labelPoints(text, "request", [matched(text, "order form")], [check("p1", "firm")], []);
    expect(point).toMatchObject({ id: "p1", status: "confirmed", statement: "order form" });
  });

  it.each([
    ["settled but vague", true, "vague"],
    ["settled but no commitment", true, "none"],
    ["not settled but firm", false, "firm"],
    ["neither", false, "vague"],
  ] as const)("labels a point Unclear when the two AI calls disagree: %s", (_name, settled, commitment) => {
    const [point] = labelPoints(text, "request", [matched(text, "order form", { settled })], [check("p1", commitment)], []);
    expect(point).toMatchObject({ status: "unclear", quote: { text: "order form" } });
  });

  it("is Unclear when the check is missing, belongs to another point, or contradicts itself", () => {
    const points = [matched(text, "order form")];
    for (const checks of [[], [check("p9", "firm")], [check("p1", "firm"), check("p1", "vague")]]) {
      expect(labelPoints(text, "request", points, checks, [])[0].status).toBe("unclear");
    }
  });

  it("drops a point whose quote is not exactly in the text", () => {
    const fake = matched(text, "order form");
    for (const quote of [
      { ...fake.quote, text: "paid order form" },
      { ...fake.quote, source: "reply" as const },
      { text: "", source: "request" as const, start: 3, end: 3 },
    ]) {
      expect(labelPoints(text, "request", [{ ...fake, quote }], [check("p1", "firm")], [])).toEqual([]);
    }
  });

  it("never uses Missing when a related keyword is in the message", () => {
    const [point] = labelPoints(text, "request", [], [], [ordering]);
    expect(point).toMatchObject({ decisionId: "ordering", status: "unclear", quote: { text: "order", source: "request" } });
  });

  it("uses Missing when nothing related is there, and matches whole words only", () => {
    const other = "The border is blue.";
    expect(labelPoints(other, "request", [], [], [ordering])).toMatchObject([
      { decisionId: "ordering", status: "missing", category: "scope" },
    ]);
  });

  it("does not add a second point when the AI already covered the decision", () => {
    const points = labelPoints(text, "request", [matched(text, "order form", { decisionId: "ordering" })], [check("p1", "firm")], [ordering]);
    expect(points).toHaveLength(1);
  });

  it("drops an unknown decision id but keeps the point", () => {
    const [point] = labelPoints(text, "request", [matched(text, "order form", { decisionId: "made-up" })], [check("p1", "firm")], []);
    expect(point).toMatchObject({ status: "confirmed", decisionId: null });
  });

  it("marks a vague word Unclear once, even when it repeats or no decision covers it", () => {
    const vague = "A modern site. Very Modern.";
    expect(labelPoints(vague, "request", [], [], [])).toMatchObject([{ status: "unclear", quote: { text: "modern" } }]);
    const style = decision("style", { keywords: ["modern"] });
    expect(labelPoints(vague, "request", [], [], [style])).toMatchObject([{ status: "unclear", decisionId: "style" }]);
  });

  it("gives every point its own id, even when the AI repeats one or copies a decision id", () => {
    const points = [
      matched(text, "order form", { id: "ordering" }),
      matched(text, "5 March", { id: "p1" }),
      matched(text, "order form", { id: "p1" }),
    ];
    const result = labelPoints(text, "request", points, [check("p1", "firm")], [ordering]);
    const ids = [...result.map((p) => p.id), "ordering"];
    expect(new Set(ids).size).toBe(ids.length);
    // One check cannot confirm two different points.
    expect(result.every((p) => p.status !== "confirmed")).toBe(true);
  });

  it("never confirms anything in a rules-only review", () => {
    const result = labelPoints(SAMPLE_MESSAGE, "request", [], [], DECISION_LISTS.website);
    expect(result.some((p) => p.status === "confirmed")).toBe(false);
    const status = (id: string) => result.find((p) => p.decisionId === id)?.status;
    expect(status("web-ordering")).toBe("unclear");
    expect(status("web-style")).toBe("unclear");
    expect(status("web-photo-supplier")).toBe("missing");
    expect(status("web-deadline")).toBe("missing");
  });

  it("always quotes the client exactly", () => {
    for (const list of Object.values(DECISION_LISTS)) {
      for (const p of labelPoints(SAMPLE_MESSAGE, "request", [], [], list)) {
        if (p.status !== "missing") expect(SAMPLE_MESSAGE.slice(p.quote.start, p.quote.end)).toBe(p.quote.text);
      }
    }
  });
});

describe("sortAnswers: Table 4", () => {
  const points = [confirmed("c", "Said", "said"), unclear("u", "vague"), missing("m", "silent")];
  it.each([
    ["said", "sure", "compare"],
    ["vague", "sure", "compare"],
    ["said", "guessing", "reread"],
    ["vague", "guessing", "reread"],
    ["silent", "sure", "blind-spot"],
    ["silent", "guessing", "open-decision"],
  ] as const)("%s + %s -> %s", (decisionId, certainty, result) => {
    expect(sortAnswers(points, [{ decisionId, optionId: "a", certainty }])).toEqual([{ decisionId, result }]);
  });
});

describe("pickQuestions", () => {
  it("matches the sample", () => {
    const { points, decisions } = SAMPLE_ANALYSIS;
    expect(pickQuestions(points, decisions, sortAnswers(points, SAMPLE_COMMIT_ANSWERS))).toEqual(SAMPLE_QUESTIONS);
  });

  it("puts blind spots first and asks at most three questions", () => {
    const decisions = [
      decision("high", { impact: 3 }), decision("mid"), decision("mid2"),
      decision("blind", { impact: 1 }),
    ];
    const points = decisions.map((d) => missing(`m-${d.id}`, d.id));
    const questions = pickQuestions(points, decisions, [{ decisionId: "blind", result: "blind-spot" }]);
    expect(questions).toHaveLength(MAX_QUESTIONS);
    expect(questions.map((q) => [q.decisionId, q.isBlindSpot])).toEqual([["blind", true], ["high", false], ["mid", false]]);
  });

  it("never asks about something Confirmed, even if it is listed as a blind spot", () => {
    expect(pickQuestions([confirmed("c", "Yes", "done")], [decision("done")], [{ decisionId: "done", result: "blind-spot" }])).toEqual([]);
  });

  it("works when the Commit step was skipped", () => {
    expect(pickQuestions([], [decision("x")], [])).toEqual([{ decisionId: "x", text: "Ask x?", isBlindSpot: false }]);
  });
});

describe("buildBrief", () => {
  it("matches the sample", () => {
    expect(buildBrief(SAMPLE_ANALYSIS.points, SAMPLE_ANALYSIS.decisions)).toEqual(SAMPLE_BRIEF);
  });

  it("fills unresolved brief fields with null", () => {
    const brief = buildBrief([unclear("u", "one"), missing("m", "two")], [decision("one"), decision("two"), decision("three")]);
    expect(brief.map((f) => [f.id, f.value, f.quote])).toEqual([["one", null, null], ["two", null, null], ["three", null, null]]);
  });

  it("keeps a decision open when the client was both clear and unclear about it", () => {
    const brief = buildBrief([confirmed("c", "Yes", "one"), unclear("u", "one")], [decision("one")]);
    expect(brief.map((f) => [f.id, f.value])).toEqual([["c", "Yes"], ["one", null]]);
  });
});

describe("buildChecklist: Safe Start", () => {
  it("splits the sample the same way", () => {
    const split = (items: typeof SAMPLE_CHECKLIST) => items.map((i) => [i.id, i.status, i.waitingOn]);
    expect(split(buildChecklist(SAMPLE_ANALYSIS.points, SAMPLE_ANALYSIS.decisions))).toEqual(split(SAMPLE_CHECKLIST));
  });

  it("never marks a task start-now while a decision it needs is open", () => {
    const decisions = [
      decision("photos", { affects: ["photo"] }), decision("form", { affects: ["form"] }),
      decision("all", { affects: "everything" }), decision("none", { affects: [] }),
    ];
    const [task] = buildChecklist([confirmed("t", "Form with photos")], decisions);
    expect(task).toMatchObject({ status: "wait", waitingOn: ["photos", "form", "all"] });
    const settled = decisions.map((d) => confirmed(`c-${d.id}`, "Yes", d.id));
    expect(buildChecklist([confirmed("t", "Form with photos"), ...settled], decisions)[0])
      .toMatchObject({ status: "start-now", waitingOn: [] });
  });

  it("matches whole words, so 'form' does not block 'platform'", () => {
    expect(buildChecklist([confirmed("t", "Choose a platform")], [decision("f", { affects: ["form"] })])[0].status).toBe("start-now");
  });

  it("waits for the big open questions when it does not recognise a task", () => {
    const decisions = [
      decision("big", { impact: 3 }), decision("small"), decision("due", { impact: 3, category: "deadline" }),
    ];
    const strange = confirmed("t", "Flying carpet");
    expect(buildChecklist([strange], decisions)[0]).toMatchObject({ status: "wait", waitingOn: ["big"] });
    expect(buildChecklist([strange, confirmed("c", "Yes", "big")], decisions)[0].status).toBe("start-now");
    expect(buildChecklist([confirmed("t", "Opening hours")], decisions)[0].status).toBe("start-now");
    // Settling a decision that affects everything does not make a strange task familiar.
    const all = decision("all", { affects: "everything" });
    expect(buildChecklist([strange, confirmed("a", "Yes", "all")], [...decisions, all])[0].waitingOn).toEqual(["big"]);
  });

  it("waits when the word is only in the client's quote", () => {
    const point = { ...confirmed("t", "Pictures"), quote: { text: "cake photos", source: "request" as const, start: 0, end: 11 } } as ReviewPoint;
    expect(buildChecklist([point], [decision("f", { affects: ["photo"] })])[0].status).toBe("wait");
  });

  it("waits when the task's own decision is still open", () => {
    expect(buildChecklist([confirmed("t", "Yes", "d"), unclear("u", "d")], [decision("d")])[0].waitingOn).toEqual(["d"]);
  });

  it("makes tasks from deliverables and features only", () => {
    const date = { ...confirmed("d", "By Friday"), kind: "date" } as ReviewPoint;
    expect(buildChecklist([date, unclear("u", null), missing("m", "x")], [])).toEqual([]);
  });
});

describe("mergeReply", () => {
  it("settles all three open decisions in the sample", () => {
    const merged = mergeReply(SAMPLE_ANALYSIS.points, SAMPLE_REPLY_RESULT.points);
    expect(merged.map((p) => p.id)).toEqual(["p1", "r1", "p3", "p6", "r2", "r3"]);
    expect(buildBrief(merged, SAMPLE_ANALYSIS.decisions).every((f) => f.value !== null)).toBe(true);
    expect(buildChecklist(merged, SAMPLE_ANALYSIS.decisions).every((i) => i.status === "start-now")).toBe(true);
  });

  it("keeps a vague reply Unclear", () => {
    expect(mergeReply([missing("m", "d")], [unclear("r", "d", "reply")])).toMatchObject([{ id: "r", status: "unclear" }]);
  });

  it("ignores silence: a Missing point replaces nothing", () => {
    const current = [confirmed("c", "Yes", "a"), unclear("u", "b"), missing("m", "c")];
    expect(mergeReply(current, [missing("x", "a"), missing("y", "b"), missing("z", "c")])).toEqual(current);
    expect(mergeReply(current, [])).toEqual(current);
  });

  it("lets the reply change or reopen something Confirmed", () => {
    const current = [confirmed("c", "By May", "d")];
    expect(mergeReply(current, [confirmed("r", "By June", "d", "reply")])).toMatchObject([{ statement: "By June" }]);
    expect(mergeReply(current, [unclear("r", "d", "reply")])).toMatchObject([{ status: "unclear" }]);
  });

  it("does not let a bare keyword in the reply undo something Confirmed", () => {
    const deadline = decision("d", { keywords: ["friday"] });
    const hit = labelPoints("Call me Friday", "reply", [], [], [deadline]);
    expect(hit).toMatchObject([{ status: "unclear" }]);
    const current = [confirmed("c", "By 5 May", "d")];
    expect(mergeReply(current, hit)).toEqual(current);
    expect(mergeReply([missing("m", "d")], hit)).toEqual(hit);
  });

  it("adds new points and never repeats an id", () => {
    const merged = mergeReply([confirmed("p1", "One")], [confirmed("p1", "Two", null, "reply")]);
    expect(merged).toHaveLength(2);
    expect(new Set(merged.map((p) => p.id)).size).toBe(2);
  });

  it("gives the same result if the same reply is merged twice", () => {
    const once = mergeReply([missing("m", "d")], [confirmed("r", "Yes", "d", "reply"), confirmed("n", "New", null, "reply")]);
    expect(mergeReply(once, [confirmed("r", "Yes", "d", "reply"), confirmed("n", "New", null, "reply")])).toEqual(once);
  });
});

describe("the freelancer's answers never reach the brief", () => {
  // Checked by `npm run typecheck`: adding a parameter for answers fails here.
  it("cannot be passed to the labels, brief or checklist", () => {
    expectTypeOf<Parameters<typeof labelPoints>>().toEqualTypeOf<[string, Source, MatchedPoint[], QuoteCheck[], Decision[]]>();
    expectTypeOf<Parameters<typeof buildBrief>>().toEqualTypeOf<[ReviewPoint[], Decision[]]>();
    expectTypeOf<Parameters<typeof buildChecklist>>().toEqualTypeOf<[ReviewPoint[], Decision[]]>();
    expectTypeOf<Parameters<typeof mergeReply>>().toEqualTypeOf<[ReviewPoint[], ReviewPoint[]]>();
    expectTypeOf<CommitAnswer>().not.toExtend<ReviewPoint>();
  });

  it("changes nothing but the questions, whatever the freelancer answers", () => {
    const { decisions } = SAMPLE_ANALYSIS;
    const certainties = [null, "sure", "guessing"] as const;
    // Every mix of option and certainty for every decision, including skipping it.
    let answerSets: CommitAnswer[][] = [[]];
    for (const d of decisions) {
      answerSets = answerSets.flatMap((set) => certainties.flatMap((certainty) =>
        certainty === null ? [set] : d.options.map((o) => [...set, { decisionId: d.id, optionId: o.id, certainty }])));
    }
    const run = (answers: CommitAnswer[]) => {
      const input = freeze(structuredClone({ sample: SAMPLE_ANALYSIS, reply: SAMPLE_REPLY_RESULT, answers }));
      const labels = labelPoints(SAMPLE_REPLY, "reply", [], [], input.sample.decisions);
      const sorted = sortAnswers(input.sample.points, input.answers);
      const questions = pickQuestions(input.sample.points, input.sample.decisions, freeze(sorted));
      const merged = mergeReply(input.sample.points, input.reply.points);
      return {
        questions,
        client: [input.sample.points, merged].map((points) => ({
          labels, points, brief: buildBrief(points, input.sample.decisions),
          checklist: buildChecklist(points, input.sample.decisions),
        })),
      };
    };
    const baseline = run([]);
    expect(answerSets.length).toBe(5 * 5 * 7);
    for (const answers of answerSets) expect(run(answers).client).toEqual(baseline.client);
    // The answers do reach the questions, so the check above is not passing by accident.
    expect(run(SAMPLE_COMMIT_ANSWERS).questions).not.toEqual(baseline.questions);
  });
});
