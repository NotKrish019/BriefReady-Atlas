import type { Decision } from "@/shared/types";

/** Names every open answer, or counts them when a name is not known. */
export function waitingText(waitingOn: string[], decisions: Pick<Decision, "id" | "label">[]): string {
  const names = waitingOn.map((id) => decisions.find((decision) => decision.id === id)?.label);
  if (names.every((name) => name !== undefined)) return `Waiting for: ${names.join(", ")}`;
  return `Waiting for ${waitingOn.length === 1 ? "1 answer" : `${waitingOn.length} answers`} from your client`;
}
