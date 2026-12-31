import { Placeholder } from "@/components/ui/Placeholder";

export interface PasteScreenProps {
  /** True while the message is being analysed. */
  busy: boolean;
  /** A message to show the user, or null. */
  error: string | null;
  /** Name the AI provider (Groq) on screen before this is called. */
  onSubmit: (message: string) => void;
}

export function PasteScreen(_props: PasteScreenProps) {
  return <Placeholder title="PasteScreen" owner="Swastik" />;
}
