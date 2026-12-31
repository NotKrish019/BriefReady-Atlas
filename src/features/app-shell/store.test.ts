import { afterEach, describe, expect, it, vi } from "vitest";
import { SAMPLE_ANALYSIS, SAMPLE_MESSAGE, SAMPLE_MISMATCHES } from "@/shared/sample";
import { initialProject, reduce } from "./flow";
import { createStore, countRecord, recordMismatches } from "./store";

function fakeStorage(start: Record<string, string> = {}) {
  const data = new Map(Object.entries(start));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

const analysed = { type: "analysed", message: SAMPLE_MESSAGE, analysis: SAMPLE_ANALYSIS } as const;

afterEach(() => vi.restoreAllMocks());

describe("store", () => {
  it("saves the project and loads it again", () => {
    const storage = fakeStorage();
    createStore("k", () => storage).dispatch(analysed);
    expect(createStore("k", () => storage).get().project).toEqual(reduce(initialProject, analysed));
  });

  it("returns the same object until something changes", () => {
    const store = createStore("k", () => fakeStorage());
    expect(store.get()).toBe(store.get());
  });

  it("starts fresh on broken or old data", () => {
    for (const raw of ["{nope", "null", '{"version":0}', '{"version":1,"project":{}}']) {
      expect(createStore("k", () => fakeStorage({ k: raw })).get().project).toEqual(initialProject);
    }
  });

  it("never leaves the app on a screen it cannot draw", () => {
    const load = (project: object) =>
      createStore("k", () => fakeStorage({ k: JSON.stringify({ version: 1, project }) })).get().project;
    // Damaged data starts fresh.
    expect(load({ step: "zzz", answers: [] })).toEqual(initialProject);
    expect(load({ step: "review", answers: [], analysis: {}, committed: true })).toEqual(initialProject);
    expect(load({ step: "review", answers: [], analysis: { points: [null], decisions: [] } })).toEqual(initialProject);
    // A step that is closed goes back to Paste.
    expect(load({ step: "review", answers: [] }).step).toBe("paste");
  });

  it("still works when storage is blocked", () => {
    const store = createStore("k", () => { throw new Error("blocked"); });
    store.dispatch(analysed);
    expect(store.get().project.step).toBe("commit");
  });

  it("deletes the project and the private record", () => {
    const storage = fakeStorage();
    const store = createStore("k", () => storage);
    store.dispatch(analysed);
    store.record(SAMPLE_MESSAGE, { "photo-supplier": "content" });
    store.deleteEverything();
    expect(storage.data.size).toBe(0);
    expect(store.get()).toMatchObject({ project: initialProject, record: {} });
  });

  it("counts each project once, however often it is compared", () => {
    const store = createStore("k", () => fakeStorage());
    store.record(SAMPLE_MESSAGE, { "photo-supplier": "content" });
    store.record(SAMPLE_MESSAGE, { "photo-supplier": "content" });
    store.record("another", { "photo-supplier": "content", deadline: "deadline" });
    expect(countRecord(store.get().record)).toEqual({ total: 3, byCategory: { content: 2, deadline: 1 } });
  });

  it("replaces the earlier entry when a corrected reply is compared", () => {
    const store = createStore("k", () => fakeStorage());
    store.record(SAMPLE_MESSAGE, { "photo-supplier": "content" });
    store.record(SAMPLE_MESSAGE, {});
    expect(countRecord(store.get().record).total).toBe(0);
  });

  it("records only Sure answers that turned out wrong", () => {
    expect(recordMismatches(SAMPLE_MISMATCHES, SAMPLE_ANALYSIS.decisions)).toEqual({ "photo-supplier": "content" });
  });
});
