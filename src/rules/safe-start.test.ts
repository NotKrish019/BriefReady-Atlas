import { describe, expect, it } from "vitest";
import type { MatchedPoint, PointKind, ProjectType, QuoteCheck } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildChecklist, labelPoints } from "./index";

/*
 * Safe Start on invented messages, using the real decision lists. The points stand
 * in for the AI's reading and were written by hand, as was what each task waits on.
 * "waits" lists the open answers the task truly needs, worked out before running.
 */
interface Said {
  quote: string;
  statement: string;
  kind?: PointKind;
  decisionId?: string;
  /** Tasks only: every open answer this task needs. [] means it is safe to start. */
  waits?: string[];
}
const CASES: { name: string; type: ProjectType; message: string; said: Said[] }[] = [
  {
    name: "gym website", type: "website",
    message: "Hi, we need a website for our gym. It should show our class timetable and a photo gallery. People should be able to join online. We will send all the photos ourselves.",
    said: [
      { quote: "show our class timetable", statement: "Class timetable", waits: [] },
      { quote: "a photo gallery", statement: "Photo gallery", waits: [] },
      { quote: "join online", statement: "Join online", waits: ["web-ordering"] },
      { quote: "We will send all the photos ourselves", statement: "The client sends the photos", kind: "responsibility", decisionId: "web-photo-supplier" },
    ],
  },
  {
    name: "salon website", type: "website",
    message: "I want a website for my salon with a price list, pictures of our work and a page about our story. Clients should book a slot.",
    said: [
      { quote: "a price list", statement: "Price list", waits: [] },
      { quote: "pictures of our work", statement: "Pictures of past work", waits: ["web-photo-supplier"] },
      { quote: "a page about our story", statement: "Page about the salon's story", waits: ["web-text-supplier", "web-pages"] },
      { quote: "book a slot", statement: "Let clients reserve a slot", waits: ["web-ordering"] },
    ],
  },
  {
    name: "tuition app", type: "mobile-app",
    message: "We need an Android app for our tuition centre. Students can see the class timetable, get reminders before class and pay fees. Android only please.",
    said: [
      { quote: "Android only please", statement: "Android only", kind: "constraint", decisionId: "app-platforms" },
      { quote: "see the class timetable", statement: "Class timetable", waits: [] },
      { quote: "get reminders before class", statement: "Reminders before class", waits: ["app-notifications"] },
      { quote: "pay fees", statement: "Pay fees", waits: ["app-payments"] },
    ],
  },
  {
    name: "cafe logo", type: "logo",
    message: "Please design a logo for my cafe. I also need it on a signboard.",
    said: [
      { quote: "design a logo for my cafe", statement: "Logo for the cafe", kind: "deliverable", waits: ["logo-name", "logo-type", "logo-style"] },
      { quote: "need it on a signboard", statement: "Signboard version", kind: "deliverable", waits: ["logo-name", "logo-type", "logo-style", "logo-colours", "logo-uses"] },
    ],
  },
  {
    name: "wedding video", type: "other",
    message: "Can you edit our wedding video into a 5 minute highlight film? Add our favourite song. I will share the footage on a drive link.",
    said: [
      { quote: "a 5 minute highlight film", statement: "One 5 minute highlight film", kind: "deliverable", decisionId: "any-deliverable", waits: ["any-materials", "any-amount"] },
      { quote: "Add our favourite song", statement: "Add the couple's favourite song", waits: ["any-materials", "any-style", "any-amount"] },
    ],
  },
  {
    name: "data entry", type: "other",
    message: "I have 500 scanned bills. Please type them into an Excel sheet, one row per bill. I will send you the scans today.",
    said: [
      { quote: "type them into an Excel sheet, one row per bill", statement: "Excel sheet with one row per bill", kind: "deliverable", decisionId: "any-deliverable", waits: [] },
      { quote: "500 scanned bills", statement: "500 bills", kind: "constraint", decisionId: "any-amount" },
      { quote: "I will send you the scans today", statement: "The client sends the scans", kind: "responsibility", decisionId: "any-materials" },
      { quote: "Excel sheet", statement: "Excel file", kind: "constraint", decisionId: "any-format" },
    ],
  },
];

describe("Safe Start on realistic messages", () => {
  it.each(CASES)("$name", ({ type, message, said }) => {
    const points = said.map((s, i): MatchedPoint => {
      const start = message.indexOf(s.quote);
      expect(start, s.quote).toBeGreaterThanOrEqual(0);
      return {
        id: `p${i + 1}`, kind: s.kind ?? "feature", statement: s.statement, decisionId: s.decisionId ?? null, settled: true,
        quote: { text: s.quote, source: "request", start, end: start + s.quote.length },
      };
    });
    const checks = points.map((p): QuoteCheck => ({ pointId: p.id, commitment: "firm", commitsTo: "" }));
    const decisions = DECISION_LISTS[type];
    const checklist = buildChecklist(labelPoints(message, "request", points, checks, decisions), decisions);

    const expected = said.filter((s) => s.waits).map((s) => [s.statement, s.waits?.length ? "wait" : "start-now", [...s.waits!].sort()]);
    expect(checklist.map((t) => [t.task, t.status, [...t.waitingOn].sort()])).toEqual(expected);
  });
});

describe("Safe Start understands other words for the same thing", () => {
  it.each([
    ["Before and after shots of haircuts", "web-photo-supplier"],
    ["Product catalogue", "web-photo-supplier"],
    ["Reserve a table", "web-ordering"],
    ["Donate button", "web-ordering"],
    ["WhatsApp chat button", "web-ordering"],
    ["Newsletter subscription", "web-ordering"],
    ["Request a quote", "web-ordering"],
    ["Menu with dishes", "web-text-supplier"],
    ["Meet the team section", "web-text-supplier"],
    ["Certificates and awards", "web-text-supplier"],
    ["Hindi and English versions", "web-text-supplier"],
    ["Instagram feed", "web-updates"],
  ])("%s waits for %s", (task, id) => {
    const quote = { text: task, source: "request" as const, start: 0, end: task.length };
    const [item] = buildChecklist([{
      id: "p1", label: "Feature", decisionId: null, status: "confirmed", kind: "feature", statement: task, quote,
    }], DECISION_LISTS.website);
    expect(item.waitingOn).toContain(id);
  });
});

describe("Missing is not used when the client did speak about it", () => {
  it.each([
    ["Need a site by 15 Jan", "web-deadline"],
    ["I'll send photos and text", "web-photo-supplier"],
    ["I’ll send photos and text", "web-photo-supplier"],
    ["I will send the text myself", "web-text-supplier"],
  ])("%s", (message, id) => {
    const point = labelPoints(message, "request", [], [], DECISION_LISTS.website).find((p) => p.decisionId === id);
    expect(point?.status).toBe("unclear");
  });
});
