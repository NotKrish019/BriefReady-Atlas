import { Placeholder } from "@/components/ui/Placeholder";
import type { CommitAnswer, Decision, ReplyResponse } from "@/shared/types";

export interface RevealScreenProps {
  message: string;
  decisions: Decision[];
  answers: CommitAnswer[];
  onReply: (reply: string, result: ReplyResponse) => void;
}

export function RevealScreen(_props: RevealScreenProps) {
  return <Placeholder title="RevealScreen" owner="Krish" />;
}
