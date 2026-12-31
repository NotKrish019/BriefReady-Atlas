import { notBuilt } from "@/shared/not-built";
import type { CommitAnswer, Mismatch, ReplyAnswer } from "@/shared/types";

/** Mismatch Reveal. Pure, and runs in the browser so the answers never leave it. */
export function compareReply(_answers: CommitAnswer[], _reply: ReplyAnswer[]): Mismatch[] {
  return notBuilt("Krish", "compareReply");
}
