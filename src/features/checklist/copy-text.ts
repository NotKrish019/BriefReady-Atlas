import type { ChecklistItem } from "@/shared/types";

export function checklistToText(items: ChecklistItem[]): string {
  const group = (title: string, status: ChecklistItem["status"]) => {
    const tasks = items.filter((item) => item.status === status && item.task.trim());
    return tasks.length
      ? [`${title}\n${tasks.map((item) => `- ${item.task}${item.editedByUser ? " (my edit)" : ""}`).join("\n")}`]
      : [];
  };
  return [...group("Start now", "start-now"), ...group("Wait for the client's answer", "wait")].join("\n\n");
}
