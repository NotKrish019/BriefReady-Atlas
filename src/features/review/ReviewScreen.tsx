import { Placeholder } from "@/components/ui/Placeholder";
import type { ReviewMode, ReviewPoint } from "@/shared/types";

export interface ReviewScreenProps {
  message: string;
  /** Say clearly that the AI did not run when this is "rules-only". */
  mode: ReviewMode;
  points: ReviewPoint[];
}

export function ReviewScreen(_props: ReviewScreenProps) {
  return <Placeholder title="ReviewScreen" owner="Swastik" />;
}
