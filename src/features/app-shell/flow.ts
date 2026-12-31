/*
 * The app's state and how it moves between steps. Pure, so it is easy to test.
 * Everything here stays in the browser.
 */
import { MAX_COMMIT_QUESTIONS } from "@/shared/limits";
import type {
  AnalyseResponse, BriefField, ChecklistItem, ClientQuestion, CommitAnswer, Decision,
  Mismatch, ReplyResponse, ReviewMode, ReviewPoint,
} from "@/shared/types";

export type Step = "paste" | "commit" | "review" | "questions" | "reveal" | "brief" | "start";

export interface Reveal {
  reply: string;
  mode: ReviewMode;
  /** null when the AI did not read the reply. */
  mismatches: Mismatch[] | null;
}

export interface Project {
  step: Step;
  message: string;
  analysis: AnalyseResponse | null;
  /** True once Commit is done or skipped. From then on the answers are locked. */
  committed: boolean;
  answers: CommitAnswer[];
  /** The review after the client's reply. null until then. */
  replyPoints: ReviewPoint[] | null;
  reveal: Reveal | null;
  /** The user's edits. null means "use what the rules build". */
  questions: ClientQuestion[] | null;
  brief: BriefField[] | null;
  checklist: ChecklistItem[] | null;
}

export const initialProject: Project = {
  step: "paste",
  message: "",
  analysis: null,
  committed: false,
  answers: [],
  replyPoints: null,
  reveal: null,
  questions: null,
  brief: null,
  checklist: null,
};

export type Action =
  | { type: "analysed"; message: string; analysis: AnalyseResponse }
  | { type: "committed"; answers: CommitAnswer[] }
  | { type: "go"; step: Step }
  | { type: "replied"; reply: string; result: ReplyResponse; mismatches: Mismatch[] | null; points: ReviewPoint[] | null }
  | { type: "questions"; questions: ClientQuestion[] }
  | { type: "brief"; brief: BriefField[] }
  | { type: "checklist"; checklist: ChecklistItem[] }
  | { type: "clear" };

/** Which steps the user may open now. */
export function canOpen(project: Project, step: Step): boolean {
  if (step === "paste") return true;
  if (!project.analysis) return false;
  return step === "commit" ? !project.committed : project.committed;
}

export function reduce(project: Project, action: Action): Project {
  switch (action.type) {
    case "analysed": {
      // Same message again: keep the work already done, and keep the answers locked.
      if (project.analysis && project.message === action.message) {
        const step = project.committed ? "review" : "commit";
        if (project.analysis === action.analysis) return { ...project, step };
        // A new reading of it: anything built on the old reading's reply is dropped.
        const ids = new Set(action.analysis.decisions.map((d) => d.id));
        return {
          ...project,
          step,
          analysis: action.analysis,
          answers: project.answers.filter((a) => ids.has(a.decisionId)),
          replyPoints: null,
          reveal: null,
          questions: null,
        };
      }
      return { ...initialProject, step: "commit", message: action.message, analysis: action.analysis };
    }
    case "committed":
      if (project.committed || !project.analysis) return project;
      return { ...project, committed: true, answers: action.answers, step: "review" };
    case "go":
      return canOpen(project, action.step) ? { ...project, step: action.step } : project;
    case "replied":
      return {
        ...project,
        reveal: { reply: action.reply, mode: action.result.mode, mismatches: action.mismatches },
        replyPoints: action.points,
        // The reply changes what still needs asking.
        questions: action.points ? null : project.questions,
      };
    case "questions":
      return { ...project, questions: action.questions };
    case "brief":
      return { ...project, brief: action.brief };
    case "checklist":
      return { ...project, checklist: action.checklist };
    case "clear":
      return initialProject;
  }
}

/** Chosen by impact only, so Commit gives no hint about what the client said. */
export function commitDecisions(decisions: Decision[]): Decision[] {
  return [...decisions].sort((a, b) => b.impact - a.impact).slice(0, MAX_COMMIT_QUESTIONS);
}
