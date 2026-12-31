import { Placeholder } from "@/components/ui/Placeholder";
import type { CommitAnswer, Decision } from "@/shared/types";

export interface CommitScreenProps {
  decisions: Decision[];
  /** Called with [] when the freelancer skips this step. */
  onDone: (answers: CommitAnswer[]) => void;
}

export function CommitScreen(_props: CommitScreenProps) {
  return <Placeholder title="CommitScreen" owner="Swastik" />;
}
