import { Placeholder } from "@/components/ui/Placeholder";
import type { CommitAnswer, Decision, Mismatch } from "@/shared/types";

export interface RevealScreenProps {
  decisions: Decision[];
  answers: CommitAnswer[];
  busy: boolean;
  error: string | null;
  /** null until the client's reply has been compared. */
  mismatches: Mismatch[] | null;
  onSubmitReply: (reply: string) => void;
}

export function RevealScreen(_props: RevealScreenProps) {
  return <Placeholder title="RevealScreen" owner="Swastik" />;
}
