import type { PointKind } from "@/shared/types";

/** Short names for a kind of point, used when there is no better label. */
export const KIND_LABELS: Record<PointKind, string> = {
  goal: "Goal", deliverable: "Deliverable", feature: "Feature",
  constraint: "Requirement", date: "Date", responsibility: "Responsibility",
};
