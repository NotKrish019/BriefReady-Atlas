import type { ClientQuestion } from "@/shared/types";

/** The message the freelancer pastes to the client. Blind spots stay private. */
export function questionsToText(questions: ClientQuestion[]): string {
  const texts = questions.map((question) => question.text.trim()).filter(Boolean);
  if (texts.length === 1) return `Hi! Before I start, a quick question:\n\n${texts[0]}`;
  return `Hi! Before I start, a few quick questions:\n\n${texts.map((text, index) => `${index + 1}. ${text}`).join("\n")}`;
}
