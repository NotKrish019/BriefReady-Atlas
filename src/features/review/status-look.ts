import type { IconName } from "@/components/ui/Icon";
import type { PointStatus } from "@/shared/types";

/** Each status has a word and an icon as well as a colour. */
export const STATUS_LOOK: Record<PointStatus, { word: string; icon: IconName; bold: string }> = {
  confirmed: { word: "Confirmed", icon: "check", bold: "bg-confirmed-bold" },
  unclear: { word: "Unclear", icon: "wave", bold: "bg-unclear-bold" },
  missing: { word: "Missing", icon: "cross", bold: "bg-missing-bold" },
};
