import type { AnalyseResponse, CommitAnswer, Decision, Quote } from "./types";

/**
 * Invented sample data, modelled on Table 5 of the Round 1 plan. It is not a
 * real client request. Build screens and rules against it before the AI works.
 */
export const SAMPLE_MESSAGE =
  "Hi! I run a small bakery and want a modern website. It should have cards for each item with weight and price, and a customisable cake form. I also want nice photos of the cakes.";

function quote(text: string): Quote {
  const start = SAMPLE_MESSAGE.indexOf(text);
  if (start < 0) throw new Error(`Sample quote not in message: ${text}`);
  return { text, source: "request", start, end: start + text.length };
}

const decisions: Decision[] = [
  {
    id: "ordering",
    category: "scope",
    label: "How customers order",
    commitQuestion: "How will customers order?",
    clientQuestion: "Should the cake form send you an enquiry, or take a paid order?",
    options: [
      { id: "enquiry", label: "Send an enquiry" },
      { id: "pay-online", label: "Pay online" },
    ],
    keywords: ["order", "form", "buy", "checkout"],
    impact: 3,
  },
  {
    id: "photo-supplier",
    category: "content",
    label: "Who supplies photos",
    commitQuestion: "Who will supply the photos?",
    clientQuestion: "Will you send us the photos, or should we arrange them?",
    options: [
      { id: "client", label: "The client" },
      { id: "builder", label: "Me" },
    ],
    keywords: ["supply", "provide", "send you"],
    impact: 3,
  },
  {
    id: "deadline",
    category: "deadline",
    label: "Deadline",
    commitQuestion: "When is it due?",
    clientQuestion: "Is there a date you need this live by?",
    options: [
      { id: "two-weeks", label: "Within two weeks" },
      { id: "one-month", label: "Within a month" },
      { id: "flexible", label: "No fixed date" },
    ],
    keywords: ["deadline", "by", "week", "month", "asap"],
    impact: 2,
  },
];

export const SAMPLE_ANALYSIS: AnalyseResponse = {
  mode: "ai",
  projectType: "website",
  decisions,
  points: [
    {
      id: "p1",
      label: "Item cards",
      decisionId: null,
      status: "confirmed",
      kind: "feature",
      statement: "A card for each item, with weight and price",
      quote: quote("cards for each item with weight and price"),
    },
    {
      id: "p2",
      label: "How customers order",
      decisionId: "ordering",
      status: "unclear",
      kind: "feature",
      reason: "The form could send an enquiry or take a paid order.",
      quote: quote("a customisable cake form"),
    },
    {
      id: "p3",
      label: "Style",
      decisionId: null,
      status: "unclear",
      kind: "constraint",
      reason: "“Modern” means different things to different people.",
      quote: quote("modern"),
    },
    { id: "p4", label: "Who supplies photos", decisionId: "photo-supplier", status: "missing", category: "content" },
    { id: "p5", label: "Deadline", decisionId: "deadline", status: "missing", category: "deadline" },
  ],
};

export const SAMPLE_COMMIT_ANSWERS: CommitAnswer[] = [
  { decisionId: "ordering", optionId: "pay-online", certainty: "guessing" },
  { decisionId: "photo-supplier", optionId: "client", certainty: "sure" },
  { decisionId: "deadline", optionId: "one-month", certainty: "guessing" },
];
