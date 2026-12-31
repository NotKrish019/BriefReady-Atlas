import { describe, expect, it } from "vitest";
import { DECISION_LISTS, findDecisions } from "./index";

const all = Object.values(DECISION_LISTS).flat();

describe("decision lists", () => {
  it("has 8 to 12 decisions for a website, and fills every other list", () => {
    expect(DECISION_LISTS.website.length).toBeGreaterThanOrEqual(8);
    expect(DECISION_LISTS.website.length).toBeLessThanOrEqual(12);
    for (const list of Object.values(DECISION_LISTS)) expect(list.length).toBeGreaterThanOrEqual(8);
  });

  it("uses each id once across every list", () => {
    const ids = all.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers everything the task asks for in the website list", () => {
    const ids = DECISION_LISTS.website.map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining([
      "web-text-supplier", "web-photo-supplier", "web-ordering", "web-pages",
      "web-deadline", "web-updates", "web-revisions", "web-style",
    ]));
  });

  it("covers all six categories in the general list", () => {
    expect(new Set(DECISION_LISTS.other.map((d) => d.category))).toEqual(
      new Set(["scope", "content", "updates", "deadline", "payment", "handover"]),
    );
  });

  it("gives each decision real choices, questions and lower-case keywords", () => {
    for (const d of all) {
      expect(d.options.length, d.id).toBeGreaterThanOrEqual(2);
      expect(new Set(d.options.map((o) => o.id)).size, d.id).toBe(d.options.length);
      expect(d.commitQuestion.endsWith("?"), d.id).toBe(true);
      expect(d.clientQuestion, d.id).toContain("?");
      expect(d.keywords.length, d.id).toBeGreaterThan(0);
      for (const word of d.keywords) expect(word, d.id).toBe(word.toLowerCase().trim());
    }
  });

  it("finds decisions by id, in order, and drops unknown ids", () => {
    expect(findDecisions(["web-style", "invented", "web-pages"]).map((d) => d.id)).toEqual(["web-style", "web-pages"]);
  });
});
