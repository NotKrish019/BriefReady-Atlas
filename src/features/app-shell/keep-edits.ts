import type { BriefField, ChecklistItem } from "@/shared/types";

/*
 * After the client's reply the brief and checklist are rebuilt. Only the text the
 * user typed is carried over. Quotes, status and waiting lists come from the new result.
 */

type Editable = { id: string; editedByUser: boolean };

/*
 * Reply point ids start again with every reply, so an id alone can name a different
 * thing. An edit follows its id only when the label or the client's words agree too.
 */
const sameField = (a: BriefField, b: BriefField) => a.id === b.id && a.label === b.label;
const sameTask = (a: ChecklistItem, b: ChecklistItem) => a.id === b.id && a.quote.text === b.quote.text;

/** Edits whose field or task is no longer in the new result. */
function lost<T extends Editable>(fresh: T[], old: T[] | null, same: (a: T, b: T) => boolean): T[] {
  return old?.filter((o) => o.editedByUser && !fresh.some((f) => same(f, o))) ?? [];
}

/** Adds the lost edits at the end, under another id if theirs is now taken. */
function append<T extends Editable>(kept: T[], extra: T[]): T[] {
  return extra.reduce<T[]>((all, item) => {
    let id = item.id;
    while (all.some((other) => other.id === id)) id = `kept-${id}`;
    return [...all, { ...item, id }];
  }, kept);
}

export function keepBriefEdits(fresh: BriefField[], old: BriefField[] | null): BriefField[] {
  const dropped = lost(fresh, old, sameField);
  const added = fresh.filter((f) => !old?.some((o) => sameField(f, o)));
  // A field can come back under a new id after the reply. Its label finds it, but only when one field on each side has it.
  const renamed = (field: BriefField) => {
    const only = (list: BriefField[]) => list.filter((f) => f.label === field.label).length === 1;
    return added.includes(field) && only(added) && only(dropped)
      ? dropped.find((o) => o.label === field.label) : undefined;
  };
  const used = new Set<BriefField>();
  const kept = fresh.map((field) => {
    const mine = old?.find((o) => sameField(field, o) && o.editedByUser) ?? renamed(field);
    if (!mine) return field;
    used.add(mine);
    return { ...field, value: mine.value, editedByUser: true };
  });
  return append(kept, dropped.filter((o) => !used.has(o)));
}

export function keepChecklistEdits(fresh: ChecklistItem[], old: ChecklistItem[] | null): ChecklistItem[] {
  const kept = fresh.map((item) => {
    const mine = old?.find((o) => sameTask(item, o) && o.editedByUser);
    return mine ? { ...item, task: mine.task, editedByUser: true } : item;
  });
  // Its old status cannot be trusted, so a task that dropped out waits.
  return append(kept, lost(fresh, old, sameTask).map((item) => ({ ...item, status: "wait" as const, waitingOn: [] })));
}
