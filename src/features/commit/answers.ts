import type { CommitAnswer } from "@/shared/types";

export type Picks = Record<string, { optionId: string; certainty?: CommitAnswer["certainty"] }>;

export function toAnswers(picks: Picks): CommitAnswer[] {
  return Object.entries(picks).flatMap(([decisionId, { optionId, certainty }]) =>
    certainty ? [{ decisionId, optionId, certainty }] : [],
  );
}

export function unfinished(picks: Picks): string[] {
  return Object.keys(picks).filter((id) => !picks[id].certainty);
}
