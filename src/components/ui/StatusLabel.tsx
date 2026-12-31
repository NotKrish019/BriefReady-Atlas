import type { PointStatus } from "@/shared/types";
import { Icon, type IconName } from "./Icon";

/** Each label has its own word, icon and border, so none relies on colour. */
const LABELS: Record<PointStatus, { word: string; style: string; icon: IconName }> = {
  confirmed: { word: "Confirmed", style: "border-confirmed bg-confirmed-soft text-confirmed", icon: "check" },
  unclear: { word: "Unclear", style: "border-unclear bg-unclear-soft text-unclear", icon: "wave" },
  missing: { word: "Missing", style: "border-dashed border-missing bg-missing-soft text-missing", icon: "cross" },
};

export function StatusLabel({ status }: { status: PointStatus }) {
  const { word, style, icon } = LABELS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border-[1.5px] px-2 py-0.5 text-sm font-bold ${style}`}>
      <Icon name={icon} className="size-3.5" />
      {word}
    </span>
  );
}
