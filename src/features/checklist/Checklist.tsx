import { Placeholder } from "@/components/ui/Placeholder";
import type { ChecklistItem } from "@/shared/types";

export interface ChecklistProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}

export function Checklist(_props: ChecklistProps) {
  return <Placeholder title="Checklist" owner="Swastik" />;
}
