import { Placeholder } from "@/components/ui/Placeholder";
import type { ChecklistItem } from "@/shared/types";

export interface ChecklistProps {
  items: ChecklistItem[];
}

export function Checklist(_props: ChecklistProps) {
  return <Placeholder title="Checklist" owner="Janis" />;
}
