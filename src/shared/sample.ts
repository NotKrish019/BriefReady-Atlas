import type {
  AnalyseResponse, BriefField, ChecklistItem, ClientQuestion, CommitAnswer,
  Decision, Mismatch, Quote, ReplyResponse, Source,
} from "./types";

/**
 * Invented sample data, modelled on Table 5 of the Round 1 plan. It is not a
 * real client request. Build screens and rules against it before the AI works.
 */
export const SAMPLE_MESSAGE =
  "Hi! I run a small bakery and want a modern website. It should have cards for each item with weight and price, and a customisable cake form. I also want nice photos of the cakes.";

export const SAMPLE_REPLY =
  "The form should just send us an enquiry. Can you arrange the photos? No fixed date.";

function quote(text: string, source: Source = "request"): Quote {
  const start = (source === "request" ? SAMPLE_MESSAGE : SAMPLE_REPLY).indexOf(text);
  if (start < 0) throw new Error(`Sample quote not found: ${text}`);
  return { text, source, start, end: start + text.length };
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
    affects: ["order", "form", "checkout"],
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
    affects: ["photo", "photos", "gallery"],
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
    keywords: ["deadline", "week", "weeks", "month", "asap"],
    affects: [],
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
    {
      id: "p6",
      label: "Cake photos",
      decisionId: null,
      status: "confirmed",
      kind: "feature",
      statement: "Photos of the cakes",
      quote: quote("photos of the cakes"),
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

/** The photo question comes first because the freelancer was Sure: a blind spot. */
export const SAMPLE_QUESTIONS: ClientQuestion[] = [
  { decisionId: "photo-supplier", text: decisions[1].clientQuestion, isBlindSpot: true },
  { decisionId: "ordering", text: decisions[0].clientQuestion, isBlindSpot: false },
  { decisionId: "deadline", text: decisions[2].clientQuestion, isBlindSpot: false },
];

export const SAMPLE_BRIEF: BriefField[] = [
  {
    id: "p1", label: "Item cards", value: "A card for each item, with weight and price",
    quote: quote("cards for each item with weight and price"), editedByUser: false,
  },
  {
    id: "p6", label: "Cake photos", value: "Photos of the cakes",
    quote: quote("photos of the cakes"), editedByUser: false,
  },
  { id: "ordering", label: "How customers order", value: null, quote: null, editedByUser: false },
  { id: "photo-supplier", label: "Who supplies photos", value: null, quote: null, editedByUser: false },
  { id: "deadline", label: "Deadline", value: null, quote: null, editedByUser: false },
];

export const SAMPLE_CHECKLIST: ChecklistItem[] = [
  {
    id: "p1", task: "Item cards with weight and price",
    quote: quote("cards for each item with weight and price"),
    editedByUser: false, status: "start-now", waitingOn: [],
  },
  {
    id: "p6", task: "Add photos of the cakes",
    quote: quote("photos of the cakes"),
    editedByUser: false, status: "wait", waitingOn: ["photo-supplier"],
  },
];

/** The client's reply contradicts the freelancer's Sure answer about photos. */
export const SAMPLE_REPLY_RESULT: ReplyResponse = {
  mode: "ai",
  answers: [
    { decisionId: "ordering", optionId: "enquiry", statement: "The form sends an enquiry", quote: quote("just send us an enquiry", "reply") },
    { decisionId: "photo-supplier", optionId: "builder", statement: "The builder arranges the photos", quote: quote("Can you arrange the photos?", "reply") },
    { decisionId: "deadline", optionId: "flexible", statement: "No fixed date", quote: quote("No fixed date", "reply") },
  ],
  points: [
    { id: "r1", label: "How customers order", decisionId: "ordering", status: "confirmed", kind: "feature", statement: "The form sends an enquiry", quote: quote("just send us an enquiry", "reply") },
    { id: "r2", label: "Who supplies photos", decisionId: "photo-supplier", status: "confirmed", kind: "responsibility", statement: "The builder arranges the photos", quote: quote("Can you arrange the photos?", "reply") },
    { id: "r3", label: "Deadline", decisionId: "deadline", status: "confirmed", kind: "date", statement: "No fixed date", quote: quote("No fixed date", "reply") },
  ],
};

export const SAMPLE_MISMATCHES: Mismatch[] = [
  { decisionId: "ordering", outcome: "differs", certainty: "guessing", quote: quote("just send us an enquiry", "reply") },
  { decisionId: "photo-supplier", outcome: "differs", certainty: "sure", quote: quote("Can you arrange the photos?", "reply") },
  { decisionId: "deadline", outcome: "differs", certainty: "guessing", quote: quote("No fixed date", "reply") },
];
