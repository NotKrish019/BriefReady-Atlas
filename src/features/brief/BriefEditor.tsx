import { Placeholder } from "@/components/ui/Placeholder";
import type { BriefField } from "@/shared/types";

export interface BriefEditorProps {
  fields: BriefField[];
  onChange: (fields: BriefField[]) => void;
}

export function BriefEditor(_props: BriefEditorProps) {
  return <Placeholder title="BriefEditor" owner="Swastik" />;
}
