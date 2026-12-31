import { describe, expect, it } from "vitest";
import type { ProjectType } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { findVagueWords, labelPoints } from "./index";

/** What the rules-only review says about one decision in an invented message. */
function review(message: string, decisionId: string) {
  const type = (Object.keys(DECISION_LISTS) as ProjectType[])
    .find((key) => DECISION_LISTS[key].some((d) => d.id === decisionId))!;
  return labelPoints(message, "request", [], [], DECISION_LISTS[type]).find((p) => p.decisionId === decisionId)!;
}

describe("small talk is not mistaken for a decision", () => {
  it.each([
    ["Hi, nice to meet you! I need a logo", "logo-style"],
    ["My name is Raj and I need a logo", "logo-name"],
    ["Please have a look and tell me", "web-style"],
    ["Looking forward to a great look at it. Take a look!", "web-hosting"],
    ["Happy New Year! We want a website", "web-deadline"],
    ["Hope you had a good day", "web-deadline"],
    ["Same day reply please", "web-deadline"],
    ["Our shop is open 24/7", "web-deadline"],
    ["I'd like to order a website from you", "web-ordering"],
  ])("%s", (message, id) => {
    expect(review(message, id).status).toBe("missing");
  });

  it("still finds the real word later in the same message", () => {
    expect(review("Nice to meet you! I want a nice, modern site", "web-style")).toMatchObject({ status: "unclear", quote: { start: 27 } });
    expect(review("Happy New Year! Finish by Friday", "web-deadline")).toMatchObject({ quote: { text: "Friday" } });
  });
});

describe("who supplies something needs both the person and the thing", () => {
  it.each([
    ["You take the photos please", "web-photo-supplier", "take the photos"],
    ["I don't have any product photos", "web-photo-supplier", "I don't have any product photos"],
    ["Photos aap hi kheechna", "web-photo-supplier", "Photos aap hi kheechna"],
    ["फोटो मेरे पास हैं", "web-photo-supplier", "फोटो मेरे पास"],
    ["My assistant will write everything", "web-text-supplier", "write everything"],
  ])("%s", (message, id, quote) => {
    expect(review(message, id)).toMatchObject({ status: "unclear", quote: { text: quote } });
  });

  it.each([
    ["I also want nice photos of the cakes", "web-photo-supplier"],
    ["I will send you more details", "web-photo-supplier"],
    ["Show photos. I will send you the address", "web-photo-supplier"],
  ])("%s -> Missing", (message, id) => {
    expect(review(message, id).status).toBe("missing");
  });
});

describe("dates, money and everyday wording are noticed", () => {
  it.each([
    ["We need it by 15/01/2027", "web-deadline", "15/01/2027"],
    ["Finish before the 20th", "web-deadline", "the 20th"],
    ["Need it by 15/01 please", "web-deadline", "by 15/01"],
    ["No rush, take your time", "web-deadline", "No rush"],
    ["I will pay 15000", "web-budget", "I will pay"],
    ["Total ₹15,000 only", "web-budget", "₹15,000"],
    ["I have Rs.20000 for this", "web-budget", "Rs.20000"],
    ["I can do 20k rupees", "web-budget", "20k rupees"],
    ["Client will give content and pics", "web-photo-supplier", "give content and pics"],
    ["You can use pictures from our Instagram", "web-photo-supplier", "use pictures"],
    ["My customers are on both phones", "app-platforms", "both phones"],
  ])("%s", (message, id, quote) => {
    const point = review(message, id);
    expect(point).toMatchObject({ status: "unclear", quote: { text: quote } });
    if (point.status !== "missing") expect(message.slice(point.quote.start, point.quote.end)).toBe(quote);
  });
});

it("does not call small talk vague wording", () => {
  expect(findVagueWords("Good morning, nice to meet you. Quick question!", "request")).toEqual([]);
});
