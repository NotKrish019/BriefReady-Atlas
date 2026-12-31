import type { Quote } from "@/shared/types";

/** The client's exact words, always named as theirs and set in the client's type. */
export function ClientQuote({ quote }: { quote: Quote }) {
  return (
    <p className="text-[0.9375rem] text-muted">
      {quote.source === "reply" ? "Client replied: " : "Client said: "}
      <q className="font-client text-foreground">{quote.text}</q>
    </p>
  );
}
