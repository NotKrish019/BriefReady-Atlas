import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import type { Mismatch } from "@/shared/types";
import { isWrongSure } from "./reveal-order";

type Look = { verdict: string; icon: IconName; color: string };

const LOOKS: Record<Mismatch["outcome"], Look> = {
  differs: { verdict: "Your guess was different", icon: "swap", color: "bg-unclear-bold" },
  compare: { verdict: "You decide if these match", icon: "question", color: "bg-sky" },
  "still-open": { verdict: "They did not answer this", icon: "hourglass", color: "bg-surface" },
  match: { verdict: "You had this right", icon: "check", color: "bg-confirmed-bold" },
};
const WRONG_SURE: Look = { verdict: "You were sure. They said something else.", icon: "cross", color: "bg-pink" };

export interface MismatchCardProps {
  mismatch: Mismatch;
  /** What the decision is about. */
  label: string;
  /** The freelancer's own answer, in words. */
  answer: string;
  /** Shown when the decision was already settled in the first message. */
  settledQuote?: Mismatch["quote"];
}

/** The freelancer's answer first, then the client's words arrive under it. */
export function MismatchCard({ mismatch, label, answer, settledQuote }: MismatchCardProps) {
  const wrongSure = isWrongSure(mismatch);
  const look: Look = wrongSure
    ? WRONG_SURE
    : settledQuote
      ? { verdict: "Already settled in the first message", icon: "check", color: "bg-sky" }
      : LOOKS[mismatch.outcome];
  const { verdict, icon, color } = look;
  const quote = settledQuote ?? mismatch.quote;
  const open = mismatch.outcome === "still-open" && !settledQuote;
  return (
    <Reveal
      as="li"
      className={`animate-deal overflow-hidden rounded-card border-[2.5px] border-foreground bg-surface shadow-pop ${
        open ? "border-dashed" : ""
      } ${wrongSure ? "@2xl:col-span-2" : ""}`}
    >
      <div className={`flex items-center gap-3 border-b-[2.5px] border-foreground px-4 py-3 ${open ? "border-dashed" : ""} ${color}`}>
        <span
          className={`grid shrink-0 animate-stamp place-items-center rounded-full border-[2.5px] border-foreground bg-surface [animation-delay:1.1s] ${
            wrongSure ? "size-12" : "size-9"
          }`}
        >
          <Icon name={icon} className={wrongSure ? "size-7" : "size-5"} />
        </span>
        <p className={`leading-tight font-extrabold tracking-tight ${wrongSure ? "text-2xl" : "text-lg"}`}>{verdict}</p>
      </div>
      <div className={`grid gap-3 p-4 ${wrongSure ? "@2xl:grid-cols-2" : ""}`}>
        <h3 className="col-span-full">{label}</h3>
        <div className="rounded-2xl rounded-br-sm bg-edit-soft p-3.5 text-edit">
          <p className="text-sm font-bold">You said, {mismatch.certainty}</p>
          <p className="text-lg font-bold">{answer}</p>
        </div>
        {quote ? (
          <div className="animate-answer rounded-2xl rounded-bl-sm border-[2.5px] border-foreground p-3.5">
            <p className="text-sm font-bold text-muted">{settledQuote ? "Client said earlier" : "Client replied"}</p>
            <q className={`font-client ${wrongSure ? "text-2xl leading-snug" : "text-lg"}`}>
              <span className="marker animate-sweep box-decoration-clone [animation-delay:1.2s]">{quote.text}</span>
            </q>
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-control p-3.5 text-muted">No words about this in their reply</p>
        )}
      </div>
    </Reveal>
  );
}
