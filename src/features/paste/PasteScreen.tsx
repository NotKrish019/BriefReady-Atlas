import { Placeholder } from "@/components/ui/Placeholder";

export interface PasteScreenProps {
  /** Name the AI provider (Groq) on screen before this is called. */
  onSubmit: (message: string) => void;
}

export function PasteScreen(_props: PasteScreenProps) {
  return <Placeholder title="PasteScreen" owner="Krish" />;
}
