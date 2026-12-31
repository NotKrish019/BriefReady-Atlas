import type { BriefField, ChecklistItem } from "@/shared/types";

/*
 * After the client's reply the brief and checklist are rebuilt. Only the text the
 * user typed is carried over. Quotes, status and waiting lists come from the new result.
 */

/** Edits whose field or task is no longer in the new result. */
function lost<T extends { id: string; editedByUser: boolean }>(fresh: T[], old: T[] | null): T[] {
  return old?.filter((o) => o.editedByUser && !fresh.some((f) => f.id === o.id)) ?? [];
}

export function keepBriefEdits(fresh: BriefField[], old: BriefField[] | null): BriefField[] {
  const dropped = lost(fresh, old);
  const added = fresh.filter((f) => !old?.some((o) => o.id === f.id));
  // A field can come back under a new id after the reply. Its label finds it, but only when one field on each side has it.
  const renamed = (field: BriefField) => {
    const only = (list: BriefField[]) => list.filter((f) => f.label === field.label).length === 1;
    return added.includes(field) && only(added) && only(dropped)
      ? dropped.find((o) => o.label === field.label) : undefined;
  };
  const used = new Set<BriefField>();
  const kept = fresh.map((field) => {
    const mine = old?.find((o) => o.id === field.id && o.editedByUser) ?? renamed(field);
    if (!mine) return field;
    used.add(mine);
    return { ...field, value: mine.value, editedByUser: true };
  });
  return [...kept, ...dropped.filter((o) => !used.has(o))];
}

export function keepChecklistEdits(fresh: ChecklistItem[], old: ChecklistItem[] | null): ChecklistItem[] {
  const kept = fresh.map((item) => {
    const mine = old?.find((o) => o.id === item.id && o.editedByUser);
    return mine ? { ...item, task: mine.task, editedByUser: true } : item;
  });
  // Its old status cannot be trusted, so a task that dropped out waits.
  return [...kept, ...lost(fresh, old).map((item) => ({ ...item, status: "wait" as const, waitingOn: [] }))];
}
