import { describe, expect, it } from "vitest";
import type { MatchedPoint, PointKind, ProjectType } from "@/shared/types";
import { DECISION_LISTS } from "./decision-lists";
import { buildChecklist, labelPoints } from "./index";

/* Tasks Anika saw wrongly marked "start now" with the real AI on 31 December, and others like them. */

type Said = [quote: string, decisionId: string | null, kind?: PointKind];

function checklist(type: ProjectType, message: string, said: Said[]) {
  const points = said.map(([quote, decisionId, kind = "feature"], i): MatchedPoint => {
    const start = message.indexOf(quote);
    expect(start, quote).toBeGreaterThanOrEqual(0);
    return { id: `p${i}`, kind, statement: quote, decisionId, settled: true, quote: { text: quote, source: "request", start, end: start + quote.length } };
  });
  const checks = points.map((p) => ({ pointId: p.id, commitment: "firm" as const, commitsTo: "" }));
  return buildChecklist(labelPoints(message, "request", points, checks, DECISION_LISTS[type]), DECISION_LISTS[type]);
}

describe("knowing how many or which file does not make a task safe", () => {
  it.each(["feature", "deliverable"] as const)("logo options and files wait for the kind of logo and the style (%s)", (kind) => {
    const tasks = checklist("logo", "Logo for Nimbus. Send two or three options. Vector files wanted.", [
      ["Logo for Nimbus", "logo-name", "constraint"], ["two or three options", "logo-options", kind], ["Vector files wanted", "logo-files", kind],
    ]);
    expect(tasks).toHaveLength(2);
    for (const task of tasks) {
      expect(task.status).toBe("wait");
      expect(task.waitingOn).toEqual(expect.arrayContaining(["logo-type", "logo-style"]));
    }
  });

  it.each(["feature", "deliverable"] as const)("a 5 page website waits for text, photos and ordering (%s)", (kind) => {
    for (const decisionId of ["web-pages", null]) {
      const [task] = checklist("website", "We are a law firm and need a 5 page website", [["5 page website", decisionId, kind]]);
      expect(task.waitingOn).toEqual(expect.arrayContaining(["web-text-supplier", "web-photo-supplier", "web-ordering"]));
    }
  });

  it.each([
    ["website", "Home page", "web-pages"], ["website", "Two rounds of changes", "web-revisions"],
    ["website", "Set up hosting", "web-hosting"], ["website", "Admin dashboard", "web-updates"],
    ["mobile-app", "Android app", "app-platforms"], ["mobile-app", "Publish on Play Store", "app-store-account"],
    ["other", "Deliver as MP4", "any-format"], ["other", "Three rounds of changes", "any-revisions"],
  ] as const)("%s: %s", (type, task, decisionId) => {
    expect(checklist(type, task, [[task, decisionId]])[0].status).toBe("wait");
  });

  it("starts the whole website once the big questions are answered", () => {
    const message = "A 5 page website. People send an enquiry. We send the photos. We send the text.";
    const [task] = checklist("website", message, [
      ["5 page website", "web-pages"], ["People send an enquiry", "web-ordering", "constraint"],
      ["We send the photos", "web-photo-supplier", "responsibility"], ["We send the text", "web-text-supplier", "responsibility"],
    ]);
    expect(task).toMatchObject({ status: "start-now", waitingOn: [] });
  });
});
