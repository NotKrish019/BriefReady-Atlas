import { TO_BE_CONFIRMED } from "@/shared/limits";
import type { BriefField } from "@/shared/types";

export function editField(field: BriefField, text: string): BriefField {
  const isEmpty = text.trim() === "";
  return { ...field, value: isEmpty ? null : text, editedByUser: !isEmpty };
}

export function briefToText(fields: BriefField[]): string {
  return fields
    .map(({ label, value, editedByUser }) =>
      value === null ? `${label}: ${TO_BE_CONFIRMED}` : `${label}: ${value}${editedByUser ? " (my edit)" : ""}`,
    )
    .join("\n");
}
