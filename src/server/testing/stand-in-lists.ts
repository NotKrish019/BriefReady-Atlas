import { SAMPLE_ANALYSIS } from "@/shared/sample";
import type { Category, Decision, ProjectType } from "@/shared/types";

/**
 * TESTS ONLY. Small stand-ins so the server can be tested before Janis's real
 * decision lists are pushed. The app itself never imports this folder.
 */
function decision(
  id: string, category: Category, label: string, clientQuestion: string,
  options: string[], keywords: string[], impact: 1 | 2 | 3 = 2,
): Decision {
  return {
    id, category, label, clientQuestion, commitQuestion: clientQuestion, keywords, impact, affects: [],
    options: options.map((text) => ({ id: text.toLowerCase().replaceAll(" ", "-"), label: text })),
  };
}

export const DECISION_LISTS: Record<ProjectType, Decision[]> = {
  website: [
    ...SAMPLE_ANALYSIS.decisions,
    decision("site-updates", "updates", "Who updates the site", "Who will update the site after launch?", ["Client", "Builder"], ["update"]),
    decision("page-count", "scope", "Number of pages", "How many pages do you need?", ["One page", "Up to five", "More than five"], ["page", "pages"]),
    decision("site-budget", "payment", "Budget", "What is your budget?", ["Fixed price", "Hourly"], ["budget", "price"], 3),
  ],
  "mobile-app": [
    decision("app-platform", "scope", "Phone platforms", "Which phones should the app work on?", ["Android", "iPhone", "Both"], ["android", "iphone"], 3),
  ],
  logo: [
    decision("logo-files", "handover", "File formats", "Which file formats do you need?", ["PNG", "Vector", "Both"], ["png", "svg"], 3),
  ],
  other: [
    decision("gen-deadline", "deadline", "Deadline", "When do you need this finished?", ["Within a week", "Within a month", "No fixed date"], ["deadline", "by"], 3),
    decision("gen-amount", "scope", "Amount of work", "How much is there to do?", ["Small", "Large"], ["how many"], 3),
    decision("gen-materials", "content", "Who supplies materials", "Who will supply the files or footage we need?", ["Client", "Builder"], ["supply"], 3),
    decision("gen-format", "handover", "Final format", "What format should the finished work be in?", ["Video file", "Spreadsheet", "Document"], ["format"]),
    decision("gen-payment", "payment", "Payment", "How and when will payment be made?", ["In advance", "On delivery", "In parts"], ["pay", "budget"], 3),
    decision("gen-changes", "updates", "Rounds of changes", "How many rounds of changes are included?", ["One", "Two", "Unlimited"], ["changes", "revisions"]),
    decision("gen-approver", "scope", "Who approves", "Who will approve the finished work?", ["Client", "Someone else"], ["approve"], 1),
    decision("gen-style", "content", "Style", "Do you have an example of the style you want?", ["Yes", "No"], ["style"], 1),
    decision("gen-privacy", "handover", "Private data", "Is any of the material private?", ["Yes", "No"], ["private"], 1),
    decision("gen-extras", "scope", "Extras", "Is anything else expected?", ["Yes", "No"], ["extra"], 1),
  ],
};

export function findDecisions(ids: string[]): Decision[] {
  const all = Object.values(DECISION_LISTS).flat();
  return ids.flatMap((id) => all.find((item) => item.id === id) ?? []);
}
