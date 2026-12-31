/*
 * Saving in the browser. Nothing here is ever sent anywhere. The private record
 * counts Sure answers that the client's reply contradicted.
 */
import type { Category, Decision, Mismatch } from "@/shared/types";
import { canOpen, initialProject, reduce, type Action, type Project, type Step } from "./flow";

const STEPS: Step[] = ["paste", "commit", "review", "questions", "reveal", "brief", "start"];

const objects = (list: unknown) => Array.isArray(list) && list.every((item) => typeof item === "object" && item !== null);

/** Damaged or out-of-date data must not leave the user on a screen with no way out. */
function usable(project: Project): Project {
  const { analysis, step } = project;
  if (!STEPS.includes(step) || (analysis && !(objects(analysis.points) && objects(analysis.decisions)))) {
    return initialProject;
  }
  return canOpen(project, step) ? project : { ...project, step: "paste" };
}

/** One entry per message, replaced by each new reply, so comparing a project twice does not count it twice. */
export type PrivateRecord = Record<string, Record<string, Category>>;

export interface Saved {
  version: 1;
  project: Project;
  record: PrivateRecord;
}

const EMPTY: Saved = { version: 1, project: initialProject, record: {} };

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">;

function parse(raw: string | null): Saved {
  try {
    const saved = JSON.parse(raw ?? "null");
    if (saved?.version === 1 && typeof saved.project?.step === "string" && Array.isArray(saved.project.answers)) {
      return { version: 1, project: usable({ ...initialProject, ...saved.project }), record: saved.record ?? {} };
    }
  } catch {
    // Broken data: start fresh.
  }
  return EMPTY;
}

/** storage is a function because reading window.localStorage can itself throw. */
export function createStore(key: string, storage: () => Storage) {
  let current: Saved | null = null;
  const listeners = new Set<() => void>();

  function get(): Saved {
    if (!current) {
      try {
        current = parse(storage().getItem(key));
      } catch {
        current = EMPTY;
      }
    }
    return current;
  }

  function set(next: Saved) {
    current = next;
    try {
      storage().setItem(key, JSON.stringify(next));
    } catch {
      // Storage is full or blocked: the app keeps working until the tab closes.
    }
    listeners.forEach((listener) => listener());
  }

  return {
    get,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Forget the cached copy, for when another tab has changed storage. */
    reload() {
      current = null;
      listeners.forEach((listener) => listener());
    },
    dispatch(action: Action) {
      const saved = get();
      const project = reduce(saved.project, action);
      if (project !== saved.project) set({ ...saved, project });
    },
    record(message: string, wrong: Record<string, Category>) {
      const saved = get();
      const id = hash(message);
      set({ ...saved, record: { ...saved.record, [id]: wrong } });
    },
    deleteEverything() {
      current = EMPTY;
      try {
        storage().removeItem(key);
      } catch {
        // Nothing was saved if storage is blocked.
      }
      listeners.forEach((listener) => listener());
    },
  };
}

export type Store = ReturnType<typeof createStore>;

/** Short label for a message, so the record does not keep a second copy of it. */
function hash(text: string): string {
  let value = 5381;
  for (let i = 0; i < text.length; i++) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}-${value.toString(36)}`;
}

/** The categories of the Sure answers that turned out wrong. */
export function recordMismatches(mismatches: Mismatch[], decisions: Decision[]): Record<string, Category> {
  return Object.fromEntries(
    mismatches
      .filter((m) => m.certainty === "sure" && m.outcome === "differs")
      .flatMap((m) => decisions.filter((d) => d.id === m.decisionId).map((d) => [d.id, d.category] as const)),
  );
}


export function countRecord(record: PrivateRecord) {
  const byCategory: Partial<Record<Category, number>> = {};
  const all = Object.values(record).flatMap((entry) => Object.values(entry));
  for (const category of all) byCategory[category] = (byCategory[category] ?? 0) + 1;
  return { total: all.length, byCategory };
}
