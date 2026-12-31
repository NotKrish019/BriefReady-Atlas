import { describe, expect, it } from "vitest";
import { SAMPLE_ANALYSIS, SAMPLE_MESSAGE, SAMPLE_REPLY, SAMPLE_REPLY_RESULT } from "@/shared/sample";
import { maskPrivateDetails } from "./privacy";
import { matchQuote } from "./quotes";

/** Match against a client text the way the server does: masked first. */
const match = (quote: string, text: string) => matchQuote(quote, maskPrivateDetails(text), text, "request");

/** The quote is found, and what comes back is the client's own wording. */
function expectFound(quote: string, text: string, wording: string) {
  const found = match(quote, text);
  const start = text.indexOf(wording);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(found).toEqual({ text: wording, source: "request", start, end: start + wording.length });
}

describe("finds real quotes", () => {
  it("finds every quote in the sample message and reply", () => {
    for (const point of [...SAMPLE_ANALYSIS.points, ...SAMPLE_REPLY_RESULT.points]) {
      if (point.status === "missing") continue;
      const text = point.quote.source === "request" ? SAMPLE_MESSAGE : SAMPLE_REPLY;
      expect(matchQuote(point.quote.text, maskPrivateDetails(text), text, point.quote.source)).toEqual(point.quote);
    }
  });

  it("ignores differences in spacing", () => {
    expectFound("a cake form", "I want a  cake\n\tform please", "a  cake\n\tform");
    expectFound("  a cake  form\n", "I want a cake form please", "a cake form");
    expectFound("a cake form", "I want a\u00a0cake form", "a\u00a0cake form");
  });

  it("ignores curly and straight quote marks, both ways", () => {
    expectFound("it's \"modern\"", "I want it so it’s “modern” ok", "it’s “modern”");
    expectFound("it’s “modern”", "I want it so it's \"modern\" ok", "it's \"modern\"");
  });

  it("ignores which kind of dash was typed", () => {
    expectFound("one\u2011page site", "A one-page site", "one-page site");
    expectFound("simple - and fast", "Keep it simple – and fast", "simple – and fast");
  });

  it("handles emoji, other scripts and symbols", () => {
    expectFound("a cake form", "Hi 👋🏽 a cake form 🎂", "a cake form");
    expectFound("मुझे वेबसाइट चाहिए", "नमस्ते, मुझे वेबसाइट चाहिए।", "मुझे वेबसाइट चाहिए");
    expectFound("₹50,000", "Budget ₹50,000.", "₹50,000");
  });

  it("treats the quote as plain text, not a search pattern", () => {
    expectFound("cost (max) $5.00?", "Is the cost (max) $5.00? ok", "cost (max) $5.00?");
    expect(match("c.ke", "a cake")).toBeNull();
  });
});

describe("private details", () => {
  const text = "Call me on 98765 43210 before launch";

  it("gives back the original wording where the AI saw stars", () => {
    expectFound("on ***** ***** before launch", text, "on 98765 43210 before launch");
  });

  it("does not depend on the AI counting the stars", () => {
    expectFound("on *** ******* before launch", text, "on 98765 43210 before launch");
  });

  it("rejects a quote that is only stars", () => {
    expect(match("***** *****", text)).toBeNull();
  });
});

describe("rejects invented quotes", () => {
  it.each([
    ["words the client never wrote", "take online payments", "I want a cake form"],
    ["one changed word", "a cake shop", "I want a cake form"],
    ["reordered words", "form cake", "I want a cake form"],
    ["two real parts joined up", "modern ... form", "A modern site with a form"],
    ["extra words at the end", "a cake form with payment", "I want a cake form"],
    ["an empty quote", "", "I want a cake form"],
    ["only spaces", "  \n", "I want a cake form"],
    ["only punctuation", ".", "I want a cake form."],
  ])("%s", (_case, quote, text) => expect(match(quote, text)).toBeNull());
});

describe("rejects a quote cut out of something longer", () => {
  it.each([
    ["app", "I am happy"],
    ["form", "It should perform well"],
    ["We can", "We can't pay online"],
    ["We can", "We can’t pay online"],
    ["₹50", "Budget is ₹50,000"],
    ["5 lakh", "Budget is 1.5 lakh"],
    ["12 pages", "About 10-12 pages"],
    ["वेब", "मुझे वेबसाइट चाहिए"],
  ])("%s, from: %s", (quote, text) => expect(match(quote, text)).toBeNull());

  it("still finds the word later in the text", () => {
    const found = match("app", "I am happy with an app.");
    expect(found).toMatchObject({ text: "app", start: 19, end: 22 });
  });
});

it("marks where the quote came from", () => {
  expect(matchQuote("No date", "No date", "No date", "reply")?.source).toBe("reply");
});

it("refuses to match if the masked text no longer lines up with the original", () => {
  expect(matchQuote("form", "a form", "a longer form", "request")).toBeNull();
});
