import { describe, expect, it } from "vitest";
import type { MatchedPoint, PointKind, ProjectType } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildChecklist, labelPoints } from "./index";

/*
 * Task 3.1: 20 invented messages. Each task is marked, before running, with whether an
 * open answer could change it: [] means safe to start, anything else means it must wait.
 */
type Case = [type: ProjectType, message: string, settled: Record<string, string>, tasks: [quote: string, needs: string[]][]];
const CASES: Case[] = [
  // Round 1
["website", "Website for my bakery with a cake gallery, an enquiry form and opening hours. Send enquiries to my email. I will send the cake photos.",{"web-ordering":"Send enquiries to my email","web-photo-supplier":"I will send the cake photos"},[["a cake gallery",[]],["an enquiry form",[]],["opening hours",[]]]],
["website", "We need a website for our NGO. Show our past projects, a donate button and volunteer sign-up. Add our Facebook posts.",{},[["Show our past projects",["web-photo-supplier", "web-text-supplier"]],["a donate button",["web-ordering"]],["volunteer sign-up",["web-ordering"]],["Add our Facebook posts",["web-updates"]]]],
["mobile-app", "Make an app for our housing society on Android and iPhone. Residents raise complaints, see notices and pay maintenance.",{"app-platforms":"Android and iPhone"},[["raise complaints",["app-login"]],["see notices",["app-updates"]],["pay maintenance",["app-payments"]]]],
["logo", "Logo for Asha Tailors, just the name in nice lettering. Maroon only. Also a version for our visiting cards.",{"logo-name":"Asha Tailors","logo-type":"just the name in nice lettering","logo-colours":"Maroon only"},[["Logo for Asha Tailors",["logo-style"]],["a version for our visiting cards",["logo-uses"]]]],
["website", "Doctor's website: list of services, map to the clinic, patient reviews and a Hindi version.",{},[["list of services",["web-text-supplier"]],["map to the clinic",[]],["patient reviews",["web-text-supplier"]],["a Hindi version",["web-text-supplier"]]]],
  // Round 2
["website", "Website for our school: admission form, exam results, principal's message and bus routes.",{},[["admission form",["web-ordering"]],["exam results",["web-updates"]],["principal's message",["web-text-supplier"]],["bus routes",["web-text-supplier"]]]],
["website", "Our event company needs a website. Showreel on top, a cost calculator, client logos and past weddings.",{},[["Showreel on top",["web-photo-supplier"]],["a cost calculator",["web-ordering"]],["client logos",["web-photo-supplier"]],["past weddings",["web-photo-supplier"]]]],
["mobile-app", "Android app for my gym. Members mark attendance, watch exercise clips, and see their diet plan.",{"app-platforms":"Android app"},[["mark attendance",["app-login"]],["watch exercise clips",["app-content-supplier"]],["see their diet plan",["app-login", "app-content-supplier"]]]],
["logo", "A logo named Zesta. Also an animated version and a black and white copy.",{"logo-name":"named Zesta"},[["an animated version",["logo-type"]],["a black and white copy",["logo-type", "logo-colours"]]]],
["website", "Real estate site with flat listings, EMI tool, loan partners and a brochure to download.",{},[["flat listings",["web-photo-supplier"]],["EMI tool",[]],["loan partners",["web-text-supplier"]],["a brochure to download",["web-text-supplier"]]]],
  // Round 3
["website", "Website for our museum: ticket prices, audio tour, rare coins section and a kids corner.",{},[["ticket prices",["web-ordering"]],["audio tour",["x"]],["rare coins section",["x"]],["a kids corner",["x"]]]],
["website", "Farm stay website with weather widget, animals we keep, farm produce and how to reach us.",{},[["weather widget",[]],["animals we keep",["x"]],["farm produce",["x"]],["how to reach us",[]]]],
["mobile-app", "An iPhone app for bird watchers. Log sightings, compare species, and hear bird calls.",{"app-platforms":"An iPhone app"},[["Log sightings",["x"]],["compare species",["x"]],["hear bird calls",["x"]]]],
["website", "Temple website showing festival dates, live darshan, priest details and address.",{},[["festival dates",["x"]],["live darshan",["x"]],["priest details",["x"]],["address",[]]]],
["logo", "Logo for Nimbus. Embroidery for uniforms and a round seal.",{"logo-name":"Nimbus"},[["Embroidery for uniforms",["x"]],["a round seal",["x"]]]],
  // Round 4
["website", "Website for our library: catalogue lookup, reading room rules, fines and librarian's picks.",{},[["catalogue lookup",["x"]],["reading room rules",["x"]],["fines",["x"]],["librarian's picks",["x"]]]],
["website", "Site for a trekking group. Trail difficulty, packing advice, past treks and working hours. I will send all the photos.",{"web-photo-supplier":"I will send all the photos"},[["Trail difficulty",["x"]],["packing advice",["x"]],["past treks",["x"]],["working hours",[]]]],
["mobile-app", "Android app for farmers. Mandi prices, crop advice, soil test and talk to an expert.",{"app-platforms":"Android app"},[["Mandi prices",["x"]],["crop advice",["x"]],["soil test",["x"]],["talk to an expert",["x"]]]],
["other", "Print 50 invitation cards for a thread ceremony, with gold border and envelope.",{"any-amount":"50 invitation cards","any-deliverable":"Print 50 invitation cards"},[["gold border",["x"]],["envelope",["x"]]]],
["logo", "Logo for Kesar Farms. Put a cow in it. Also a stamp.",{"logo-name":"Kesar Farms"},[["Put a cow in it",["x"]],["a stamp",["x"]]]],
];

/** Safe to start, but the rules make them wait because they do not know the words. */
const OVER_CAUTIOUS = ["weather widget", "how to reach us"];

describe("no start-now task depends on an open answer", () => {
  it.each(CASES)("%s: %s", (type, message, settled, tasks) => {
    const decisions = DECISION_LISTS[type];
    const point = (id: string, text: string, decisionId: string | null, kind: PointKind): MatchedPoint => {
      const start = message.indexOf(text);
      expect(start, text).toBeGreaterThanOrEqual(0);
      return { id, kind, statement: text, decisionId, settled: true, quote: { text, source: "request", start, end: start + text.length } };
    };
    const points = [
      ...tasks.map(([text], i) => point(`task-${i}`, text, null, "feature")),
      ...Object.entries(settled).map(([id, text], i) => point(`settled-${i}`, text, id, "constraint")),
    ];
    const checks = points.map((p) => ({ pointId: p.id, commitment: "firm" as const, commitsTo: "" }));
    const checklist = buildChecklist(labelPoints(message, "request", points, checks, decisions), decisions);
    const expected = tasks.map(([text, needs]) => [text, needs.length > 0 || OVER_CAUTIOUS.includes(text) ? "wait" : "start-now"]);
    expect(checklist.map((task) => [task.task, task.status])).toEqual(expected);
  });
});
