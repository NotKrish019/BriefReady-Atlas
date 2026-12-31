import type { BriefField, ChecklistItem } from "@/shared/types";

/*
 * After the client's reply the brief and checklist are rebuilt. Only the text the
 * user typed is carried over. Quotes, status and waiting lists come from the new result.
 */

export function keepBriefEdits(fresh: BriefField[], old: BriefField[] | null): BriefField[] {
  return fresh.map((field) => {
    const mine = old?.find((o) => o.id === field.id && o.editedByUser);
    return mine ? { ...field, value: mine.value, editedByUser: true } : field;
  });
}

export function keepChecklistEdits(fresh: ChecklistItem[], old: ChecklistItem[] | null): ChecklistItem[] {
  return fresh.map((item) => {
    const mine = old?.find((o) => o.id === item.id && o.editedByUser);
    return mine ? { ...item, task: mine.task, editedByUser: true } : item;
  });
}
