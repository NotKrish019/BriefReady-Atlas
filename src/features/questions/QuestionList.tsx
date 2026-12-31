import { Placeholder } from "@/components/ui/Placeholder";
import type { ClientQuestion } from "@/shared/types";

export interface QuestionListProps {
  questions: ClientQuestion[];
  onChange: (questions: ClientQuestion[]) => void;
}

export function QuestionList(_props: QuestionListProps) {
  return <Placeholder title="QuestionList" owner="Swastik" />;
}
