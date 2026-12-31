import { describe, expect, it } from "vitest";
import type { MatchedPoint, ReviewPoint, Source } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildBrief, buildChecklist, labelPoints, mergeReply, pickQuestions } from "./index";

/* The four things Anika said about the points her AI calls send (31 December). */

type Sent = [quote: string, decisionId: string | null, extra?: Partial<MatchedPoint>];

function review(message: string, sent: Sent[], source: Source = "request"): ReviewPoint[] {
  const points = sent.map(([quote, decisionId, extra], i): MatchedPoint => {
    const start = message.indexOf(quote);
    expect(start, quote).toBeGreaterThanOrEqual(0);
    return {
      id: `p${i + 1}`, kind: "feature", statement: `Says: ${quote}`, decisionId, settled: true,
      quote: { text: quote, source, start, end: start + quote.length }, ...extra,
    };
  });
  const checks = points.map((p) => ({ pointId: p.id, commitment: p.settled ? "firm" as const : "vague" as const, commitsTo: "" }));
  return labelPoints(message, source, points, checks, DECISION_LISTS.website);
}
const spoken = (points: ReviewPoint[]) => points.filter((p) => p.status !== "missing");
const statuses = (points: ReviewPoint[], ...ids: string[]) => ids.map((id) => points.find((p) => p.id === id)?.status);

describe("1. a point with no decision uses its statement as the label", () => {
  it("for Confirmed and Unclear points", () => {
    const points = review("Show opening hours and a map", [["opening hours", null], ["a map", null, { settled: false }]]);
    expect(points.slice(0, 2).map((p) => p.label)).toEqual(["Says: opening hours", "Says: a map"]);
  });

  it("but the brief does not print the same words as label and value", () => {
    const [field] = buildBrief(review("Show opening hours", [["opening hours", null]]), []);
    expect(field).toMatchObject({ label: "Feature", value: "Says: opening hours" });
  });

  it("falls back to the kind when the statement is empty", () => {
    expect(review("Show opening hours", [["opening hours", null, { statement: " " }]])[0].label).toBe("Feature");
  });
});

describe("2. a vague word the AI already sent is not added twice", () => {
  it.each([
    ["A modern site", "modern"],
    ["A modern site. Very modern please", "modern"],
    ["A nice, modern site", "modern"],
    ["A good site", "good"],
  ])("%s", (message, word) => {
    const about = spoken(review(message, [[word, null, { settled: false }]]))
      .filter((p) => p.status === "unclear" && p.quote.text === word);
    expect(about).toHaveLength(1);
  });

  it("links the AI's point to the style decision instead of making a second one", () => {
    const style = review("A nice, modern site", [["modern", null, { settled: false }]]).filter((p) => p.decisionId === "web-style");
    expect(style).toMatchObject([{ status: "unclear", quote: { text: "modern" } }]);
  });

  it("does not let that link undo a style the client already confirmed", () => {
    const first = review("Use our brand book for the style", [["Use our brand book for the style", "web-style"]]);
    const reply = review("Keep it modern", [["modern", null, { settled: false }]], "reply");
    expect(mergeReply(first, reply).find((p) => p.decisionId === "web-style")?.status).toBe("confirmed");
  });
});

describe("3. several points can share one quote or one decision", () => {
  const message = "Customers fill a cake form and pay online";
  const points = review(message, [
    ["Customers fill a cake form and pay online", "web-ordering", { statement: "Cake form" }],
    ["Customers fill a cake form and pay online", "web-ordering", { statement: "Pay online" }],
  ]);

  it("keeps both, with different ids, and asks nothing about them", () => {
    expect(spoken(points).map((p) => [p.id, p.status])).toEqual([["p1", "confirmed"], ["p2", "confirmed"]]);
    expect(buildChecklist(points, DECISION_LISTS.website).map((t) => t.task)).toEqual(["Cake form", "Pay online"]);
    expect(pickQuestions(points, DECISION_LISTS.website, []).map((q) => q.decisionId)).not.toContain("web-ordering");
  });

  it("asks once when several points on one decision are Unclear", () => {
    const open = review(message, [["cake form", "web-ordering", { settled: false }], ["pay online", "web-ordering", { settled: false }]]);
    expect(pickQuestions(open, DECISION_LISTS.website, []).filter((q) => q.decisionId === "web-ordering")).toHaveLength(1);
  });

  it("keeps both when the reply sends two new points with one quote", () => {
    const reply = review("Add a map and hours", [["Add a map and hours", null, { statement: "Map" }], ["Add a map and hours", null, { statement: "Hours" }]], "reply");
    const merged = mergeReply(mergeReply([], reply.slice(0, 1)), reply);
    expect(spoken(merged).filter((p) => p.decisionId === null).map((p) => p.label)).toEqual(["Map", "Hours"]);
  });
});

describe("4. points that conflict become Unclear", () => {
  const onePage = "I want a one page site. Pages: Home, About, Menu and Contact.";

  it("a one page site and a list of four pages", () => {
    const points = review(onePage, [["one page site", "web-pages"], ["Home, About, Menu and Contact", "web-pages"]]);
    expect(statuses(points, "p1", "p2")).toEqual(["unclear", "unclear"]);
    const [first] = points;
    expect(first.status === "unclear" && first.reason).toContain("Home, About, Menu and Contact");
    expect(buildBrief(points, DECISION_LISTS.website).find((f) => f.id === "web-pages")?.value).toBeNull();
  });

  it("even if the list has no decision, comes as separate points, or shares its quote", () => {
    expect(statuses(review(onePage, [["one page site", "web-pages"], ["Home, About, Menu and Contact", null]]), "p1", "p2")).toEqual(["unclear", "unclear"]);
    expect(statuses(review(onePage, [["one page site", "web-pages"], ["About", "web-pages"], ["Menu", "web-pages"]]), "p1", "p2", "p3"))
      .toEqual(["unclear", "unclear", "unclear"]);
    expect(statuses(review(onePage, [["one page site", "web-pages"], ["Home, About, Menu and Contact", "web-pages"], ["one page site", null]]), "p3")).toEqual(["unclear"]);
  });

  it.each([
    ["5 pages", "3 page site", "web-pages", "Need 5 pages. A 3 page site is fine."],
    ["by 5 March", "by 10 March", "web-deadline", "Ready by 5 March. Must be live by 10 March."],
    ["by Friday", "No rush", "web-deadline", "Need it by Friday. No rush though."],
    ["Budget is 20k", "max Rs 15,000", "web-budget", "Budget is 20k. I can pay max Rs 15,000."],
    ["two rounds of changes", "5 revisions", "web-revisions", "Include two rounds of changes. I want 5 revisions."],
  ])("%s / %s", (a, b, id, message) => {
    expect(statuses(review(message, [[a, id], [b, id]]), "p1", "p2")).toEqual(["unclear", "unclear"]);
  });

  it.each([
    ["4 pages", "Home, About, Menu and Contact", "web-pages", "I need 4 pages: Home, About, Menu and Contact."],
    ["6 pages", "Home and About", "web-pages", "I need 6 pages, with Home and About first."],
    ["by 5 March", "live on 5 March", "web-deadline", "Ready by 5 March. We go live on 5 March."],
    ["by 5 March", "you may start marketing in time", "web-deadline", "Ready by 5 March, so you may start marketing in time."],
    ["5 May", "the 5th of may", "web-deadline", "Launch 5 May. Yes, the 5th of may."],
    ["Budget is 20k", "Rs 20,000 total", "web-budget", "Budget is 20k. So Rs 20,000 total."],
    ["Budget is 20k", "pay 50% advance", "web-budget", "Budget is 20k. I will pay 50% advance."],
    ["Budget is 20k", "pay in two parts", "web-budget", "Budget is 20k. I will pay in two parts."],
    ["order form", "book 2 slots", "web-ordering", "An order form. People can book 2 slots."],
  ])("no conflict: %s / %s", (a, b, id, message) => {
    expect(statuses(review(message, [[a, id], [b, id]]), "p1", "p2")).toEqual(["confirmed", "confirmed"]);
  });

  it("lets the client's reply change an earlier answer without calling it a conflict", () => {
    const merged = mergeReply(review("Need 5 pages", [["5 pages", "web-pages"]]), review("Make it 3 pages", [["3 pages", "web-pages"]], "reply"));
    expect(merged.filter((p) => p.decisionId === "web-pages")).toMatchObject([{ status: "confirmed", quote: { text: "3 pages" } }]);
  });
});
