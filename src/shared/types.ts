/**
 * The shared contract. Every folder builds against these types.
 * Change this file only after telling the whole team (see docs/TEAM.md).
 */

/** Which client text a quote came from: the first message, or the later reply. */
export type Source = "request" | "reply";

/** An exact slice of a client text: text === clientText.slice(start, end). */
export interface Quote {
  text: string;
  source: Source;
  start: number;
  end: number;
}

export type ProjectType = "website" | "mobile-app" | "logo" | "other";

export type Category =
  | "scope"
  | "content"
  | "updates"
  | "deadline"
  | "payment"
  | "handover";

export type PointKind =
  | "goal"
  | "deliverable"
  | "feature"
  | "constraint"
  | "date"
  | "responsibility";

/** One thing a builder needs settled before starting. */
export interface Decision {
  id: string;
  category: Category;
  label: string;
  /** Asked of the freelancer in the Commit step. */
  commitQuestion: string;
  /** Sent to the client. */
  clientQuestion: string;
  options: DecisionOption[];
  /** Whole words searched for before the decision may be called Missing. */
  keywords: string[];
  /**
   * Safe Start: while this decision is open, any task containing one of these
   * whole words must wait. "everything" blocks every task, [] blocks none.
   */
  affects: "everything" | string[];
  /** 3 changes the work most. Used to order questions. */
  impact: 1 | 2 | 3;
}

export interface DecisionOption {
  id: string;
  label: string;
}

/** AI call 1 (read). Untrusted until the quote is matched in code. */
export interface ExtractedPoint {
  id: string;
  kind: PointKind;
  statement: string;
  quoteText: string;
  /** The decision this point speaks to, if any. */
  decisionId: string | null;
  /** True when call 1 believes the client settled this. */
  settled: boolean;
}

/** AI call 2 (check). It sees only the quote, never call 1's statement. */
export interface QuoteCheck {
  pointId: string;
  commitment: "firm" | "vague" | "none";
  commitsTo: string;
}

/** An extracted point whose quote was found in the client's text. */
export interface MatchedPoint extends Omit<ExtractedPoint, "quoteText"> {
  quote: Quote;
}

interface PointBase {
  id: string;
  label: string;
  decisionId: string | null;
}

/** A point without a quote can only be Missing. The type enforces it. */
export type ReviewPoint =
  | (PointBase & { status: "confirmed"; kind: PointKind; statement: string; quote: Quote })
  | (PointBase & { status: "unclear"; kind: PointKind; reason: string; quote: Quote })
  | (PointBase & { status: "missing"; category: Category });

export type PointStatus = ReviewPoint["status"];

/**
 * The freelancer's own answers. Browser only: never sent to our server or an AI,
 * never passed to anything that builds the brief.
 */
export interface CommitAnswer {
  decisionId: string;
  optionId: string;
  certainty: "sure" | "guessing";
}

/** Table 4 of the Round 1 plan. */
export interface SortedAnswer {
  decisionId: string;
  result: "compare" | "reread" | "blind-spot" | "open-decision";
}

export interface ClientQuestion {
  decisionId: string;
  text: string;
  isBlindSpot: boolean;
}

export interface BriefField {
  id: string;
  label: string;
  /** null is shown as "To be confirmed". */
  value: string | null;
  quote: Quote | null;
  editedByUser: boolean;
}

export interface ChecklistItem {
  id: string;
  task: string;
  quote: Quote;
  editedByUser: boolean;
  status: "start-now" | "wait";
  /** Decision ids still open. Empty when status is "start-now". */
  waitingOn: string[];
}

/** Mismatch Reveal: what the client's reply said, against the freelancer's answer. */
export interface Mismatch {
  decisionId: string;
  /** "compare" means the reply fits no listed option, so the freelancer judges. */
  outcome: "match" | "differs" | "compare" | "still-open";
  certainty: CommitAnswer["certainty"];
  quote: Quote | null;
}

/** What the client's reply settled. optionId is null when it fits no option. */
export interface ReplyAnswer {
  decisionId: string;
  optionId: string | null;
  statement: string;
  quote: Quote;
}

// ---- API contract ----

/** "rules-only" means the AI did not run, and the screen must say so. */
export type ReviewMode = "ai" | "rules-only";

/** POST /api/analyse */
export interface AnalyseRequest {
  message: string;
}
export interface AnalyseResponse {
  mode: ReviewMode;
  projectType: ProjectType;
  decisions: Decision[];
  points: ReviewPoint[];
}

/** POST /api/reply */
export interface ReplyRequest {
  message: string;
  reply: string;
  /** Ids only. The server looks up its own text, so nobody can alter the AI prompt. */
  decisionIds: string[];
}
export interface ReplyResponse {
  mode: ReviewMode;
  answers: ReplyAnswer[];
  /** Points from the reply only. Combine with the review using mergeReply. */
  points: ReviewPoint[];
}

export interface ApiError {
  error: string;
}
