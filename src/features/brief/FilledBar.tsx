import { Burst } from "@/components/ui/Burst";

/**
 * Counts the fields that have text. It says "filled in" and not "confirmed",
 * because the freelancer's own edits count here too.
 */
export function FilledBar({ filled, total }: { filled: number; total: number }) {
  if (total === 0) return null;
  return (
    <div className="relative mx-auto max-w-xl">
      <p className="mb-2 flex items-baseline justify-between pr-5 font-bold lg:pr-0">
        <span>{filled === total ? "All filled in!" : `${total - filled} still open`}</span>
        <span>
          <span key={filled} className="inline-block animate-tick text-2xl font-extrabold">{filled}</span> of {total} filled in
        </span>
      </p>
      <div aria-hidden="true" className="h-7 overflow-hidden rounded-full border-[2.5px] border-foreground bg-surface shadow-pop">
        <div
          className="h-full animate-stripes rounded-r-full bg-sky bg-[repeating-linear-gradient(-45deg,transparent_0_10px,#ffffff59_10px_20px)] bg-size-[28.28px_28.28px] transition-[width] duration-700 ease-spring"
          style={{ width: `${(filled / total) * 100}%` }}
        />
      </div>
      {filled === total && <Burst />}
    </div>
  );
}
