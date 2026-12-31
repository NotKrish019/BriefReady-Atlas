import { describe, expect, it } from "vitest";
import type { ProjectType } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildChecklist, detectProjectType, findVagueWords, labelPoints } from "./index";

describe("Hindi and Hinglish: project type", () => {
  it.each([
    ["Mujhe apni dukaan ke liye website chahiye", "website"],
    ["Hum logo ko ek website chahiye", "website"],
    ["Aap logo bana do", "logo"],
    ["Logo ko green rakhna", "logo"],
    ["Gym ke liye app banana hai", "mobile-app"],
    ["Cafe ka logo banwana hai", "logo"],
    ["मुझे अपनी दुकान के लिए वेबसाइट चाहिए", "website"],
    ["जिम के लिए ऐप बनाना है", "mobile-app"],
    ["कैफे का लोगो बनवाना है", "logo"],
    ["हम लोगों को मदद चाहिए", "other"],
  ] as [string, ProjectType][])("%s", (message, type) => {
    expect(detectProjectType(message)).toBe(type);
  });
});

describe("Hindi and Hinglish: Missing is not used when the client spoke about it", () => {
  it.each([
    ["Jaldi chahiye", "web-deadline", "Jaldi"],
    ["Do hafte mein bana do", "web-deadline", "hafte"],
    ["15 दिन में चाहिए", "web-deadline", "दिन"],
    ["Photo main bhej dunga", "web-photo-supplier", "Photo main bhej"],
    ["फोटो हम भेज देंगे", "web-photo-supplier", "फोटो हम भेज"],
    ["Kitna paisa lagega?", "web-budget", "Kitna paisa"],
    ["कितना खर्च आएगा?", "web-budget", "खर्च"],
    ["Sundar aur saaf design ho", "web-style", "Sundar"],
    ["रंग नीला रखना", "web-style", "रंग"],
  ])("%s", (message, id, quote) => {
    const point = labelPoints(message, "request", [], [], DECISION_LISTS.website).find((p) => p.decisionId === id);
    expect(point).toMatchObject({ status: "unclear", quote: { text: quote } });
  });

  it("matches whole Hindi words only", () => {
    const point = labelPoints("दिनेश की दुकान", "request", [], [], DECISION_LISTS.website).find((p) => p.decisionId === "web-deadline");
    expect(point?.status).toBe("missing");
  });
});

it("finds vague Hindi words", () => {
  expect(findVagueWords("Achha aur sasta, जल्दी चाहिए", "request").map((q) => q.text)).toEqual(["Achha", "sasta", "जल्दी"]);
});

it("makes a Hindi task wait for an open answer", () => {
  for (const [text, id] of [["केक की फोटो", "web-photo-supplier"], ["ऑनलाइन ऑर्डर", "web-ordering"], ["टेबल बुकिंग", "web-ordering"]]) {
    const quote = { text, source: "request" as const, start: 0, end: text.length };
    const [task] = buildChecklist([{ id: "p1", label: "Feature", decisionId: null, status: "confirmed", kind: "feature", statement: text, quote }], DECISION_LISTS.website);
    expect(task.waitingOn, text).toContain(id);
  }
});
