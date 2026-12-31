/*
 * The one place the app flow meets the other folders: Anika's API and Janis's
 * rules. liveServices is the real app. sampleServices is a development aid that
 * only knows the invented sample, and the screen says so.
 */
import * as rules from "@/rules";
import {
  SAMPLE_ANALYSIS, SAMPLE_BRIEF, SAMPLE_CHECKLIST, SAMPLE_MESSAGE, SAMPLE_QUESTIONS,
  SAMPLE_REPLY, SAMPLE_REPLY_RESULT,
} from "@/shared/sample";
import type {
  AnalyseRequest, AnalyseResponse, BriefField, ChecklistItem, ClientQuestion, CommitAnswer,
  Decision, ReplyRequest, ReplyResponse, ReviewPoint,
} from "@/shared/types";

/** null means that part could not be worked out. */
export interface Outputs {
  questions: ClientQuestion[] | null;
  brief: BriefField[] | null;
  checklist: ChecklistItem[] | null;
}

export interface Services {
  analyse(message: string): Promise<AnalyseResponse>;
  reply(message: string, reply: string, decisions: Decision[]): Promise<ReplyResponse>;
  /** The answers are used only to order questions, in the browser. */
  outputs(points: ReviewPoint[], decisions: Decision[], answers: CommitAnswer[]): Outputs;
  merge(current: ReviewPoint[], fromReply: ReviewPoint[]): ReviewPoint[] | null;
}

async function post<T>(url: string, body: unknown, lists: (keyof T)[]): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? `The server answered with status ${response.status}.`);
  if (!lists.every((key) => Array.isArray(data?.[key]))) throw new Error("The server sent an unreadable answer.");
  return data as T;
}

/** A part that is not built, or fails, must not take the whole page down. */
function attempt<T>(run: () => T): T | null {
  try {
    return run();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export const liveServices: Services = {
  analyse: (message) =>
    post<AnalyseResponse>("/api/analyse", { message } satisfies AnalyseRequest, ["points", "decisions"]),
  reply: (message, reply, decisions) =>
    post<ReplyResponse>(
      "/api/reply",
      // Every id, so the request says nothing about what the freelancer answered.
      { message, reply, decisionIds: decisions.map((d) => d.id) } satisfies ReplyRequest,
      ["answers", "points"],
    ),
  outputs: (points, decisions, answers) => ({
    questions: attempt(() => rules.pickQuestions(points, decisions, rules.sortAnswers(points, answers))),
    brief: attempt(() => rules.buildBrief(points, decisions)),
    checklist: attempt(() => rules.buildChecklist(points, decisions)),
  }),
  merge: (current, fromReply) => attempt(() => rules.mergeReply(current, fromReply)),
};

function onlySample(given: string, sample: string) {
  if (given !== sample) throw new Error("Sample mode only works with the sample text. Use the sample button.");
}

export const sampleServices: Services = {
  async analyse(message) {
    onlySample(message, SAMPLE_MESSAGE);
    return SAMPLE_ANALYSIS;
  },
  async reply(message, reply) {
    onlySample(message, SAMPLE_MESSAGE);
    onlySample(reply, SAMPLE_REPLY);
    return SAMPLE_REPLY_RESULT;
  },
  // Fixed sample results. They are not worked out from the answers.
  outputs: () => ({ questions: SAMPLE_QUESTIONS, brief: SAMPLE_BRIEF, checklist: SAMPLE_CHECKLIST }),
  merge: (current, fromReply) => [
    ...current.filter((p) => !fromReply.some((r) => r.decisionId === p.decisionId && p.decisionId)),
    ...fromReply,
  ],
};
