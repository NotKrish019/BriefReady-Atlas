"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BriefEditor } from "@/features/brief/BriefEditor";
import { Checklist } from "@/features/checklist/Checklist";
import { CommitScreen } from "@/features/commit/CommitScreen";
import { PasteScreen } from "@/features/paste/PasteScreen";
import { QuestionList } from "@/features/questions/QuestionList";
import { RevealScreen } from "@/features/reveal/RevealScreen";
import { ReviewScreen } from "@/features/review/ReviewScreen";
import { SAMPLE_MESSAGE } from "@/shared/sample";
import { compareReply } from "./compare-reply";
import { canOpen, commitDecisions, type Step } from "./flow";
import { keepBriefEdits, keepChecklistEdits } from "./keep-edits";
import { liveServices, sampleServices } from "./services";
import { countRecord, createStore, recordMismatches, type Store } from "./store";
import { alert, button, card, primary } from "./styles";

const liveStore = createStore("briefready:v1", () => window.localStorage);
const sampleStore = createStore("briefready:sample:v1", () => window.localStorage);

const STEPS: { step: Step; title: string }[] = [
  { step: "paste", title: "Paste" },
  { step: "commit", title: "Commit" },
  { step: "review", title: "Review" },
  { step: "questions", title: "Ask" },
  { step: "reveal", title: "Reveal" },
  { step: "start", title: "Start" },
];

const never = () => () => {};

/** Development only: add ?sample=1 to the address to run without the AI or rules. */
const wantsSample = () =>
  process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("sample") === "1";

export function BriefReadyApp() {
  const sample = useSyncExternalStore(never, wantsSample, () => false);
  const store = sample ? sampleStore : liveStore;
  const saved = useSyncExternalStore(store.subscribe, store.get, () => null);

  useEffect(() => {
    const changed = () => store.reload();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [store]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">BriefReady</h1>
      {sample && <p className={alert}>Sample data mode: invented results, not an AI reading.</p>}
      {saved ? <Flow store={store} saved={saved} sample={sample} /> : <p>Loading…</p>}
    </main>
  );
}

function Flow({ store, saved, sample }: { store: Store; saved: ReturnType<Store["get"]>; sample: boolean }) {
  const services = sample ? sampleServices : liveServices;
  const { project } = saved;
  const { step, analysis } = project;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Bumped by each new request and by delete, so a late answer is ignored.
  const request = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const cancelled = useRef(false);
  const shown = useRef<Step | null>(null);

  const points = project.replyPoints ?? analysis?.points;
  const outputs = useMemo(
    () =>
      points && analysis && project.committed
        ? services.outputs(points, analysis.decisions, project.answers)
        : null,
    [services, points, analysis, project.committed, project.answers],
  );

  // Move focus to the new step's heading, and let the browser's Back button work.
  useEffect(() => {
    if (shown.current === null) {
      // Opening a saved project: give Back somewhere to go inside the app.
      if (!window.history.state?.step && step !== "paste") {
        window.history.replaceState({ step: "paste" }, "");
        window.history.pushState({ step }, "");
      } else window.history.replaceState({ step }, "");
    } else if (shown.current !== step) {
      // Commit closes once done, so the review takes its place in history.
      if (shown.current === "commit" && step === "review") window.history.replaceState({ step }, "");
      else if (window.history.state?.step !== step) window.history.pushState({ step }, "");
      heading.current?.focus();
      window.scrollTo(0, 0);
    }
    shown.current = step;
  }, [step]);

  useEffect(() => {
    if (!confirmingDelete && cancelled.current) deleteButton.current?.focus();
    cancelled.current = false;
  }, [confirmingDelete]);

  useEffect(() => {
    const back = (event: PopStateEvent) => {
      const wanted: Step | undefined = event.state?.step;
      if (!wanted) return;
      // Skip over steps that are now closed, such as Commit after the review.
      if (canOpen(store.get().project, wanted)) store.dispatch({ type: "go", step: wanted });
      else window.history.back();
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [store]);

  function go(next: Step) {
    setError(null);
    store.dispatch({ type: "go", step: next });
  }

  async function run(work: (stale: () => boolean) => Promise<void>) {
    const mine = ++request.current;
    const stale = () => mine !== request.current;
    setBusy(true);
    setError(null);
    try {
      await work(stale);
    } catch (problem) {
      if (!stale()) setError(problem instanceof Error ? problem.message : "Something went wrong.");
    } finally {
      if (!stale()) setBusy(false);
    }
  }

  const analyse = (message: string) =>
    run(async (stale) => {
      // Reuse the saved AI review of the same message. A rules-only one is tried again.
      const reuse = project.message === message && analysis?.mode === "ai" ? analysis : null;
      const result = reuse ?? (await services.analyse(message));
      if (!stale()) store.dispatch({ type: "analysed", message, analysis: result });
    });

  const compare = (reply: string) =>
    run(async (stale) => {
      if (!analysis) return;
      const result = await services.reply(project.message, reply, analysis.decisions);
      if (stale()) return;
      const merged = services.merge(analysis.points, result.points);
      const mismatches = result.mode === "ai" ? compareReply(project.answers, result.answers) : null;
      store.dispatch({ type: "replied", reply, result, mismatches, points: merged });
      if (mismatches) store.record(project.message, recordMismatches(mismatches, analysis.decisions));
      if (!merged) setError("The reply was read, but the review and brief could not be updated from it.");
    });

  function deleteEverything() {
    request.current++;
    liveStore.deleteEverything();
    sampleStore.deleteEverything();
    setBusy(false);
    setError(null);
    setConfirmingDelete(false);
  }

  const index = STEPS.findIndex((s) => s.step === step);
  const next = STEPS.slice(index + 1).find((s) => canOpen(project, s.step));
  const missing = <p className={alert}>This part could not be worked out yet.</p>;

  return (
    <>
      <nav aria-label="Steps">
        <ol className="flex flex-wrap gap-2">
          {STEPS.filter((s) => s.step !== "commit" || !project.committed).map((s) => (
            <li key={s.step}>
              <button
                type="button"
                className={s.step === step ? primary : button}
                aria-current={s.step === step ? "step" : undefined}
                disabled={!canOpen(project, s.step)}
                onClick={() => go(s.step)}
              >
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold">
        {STEPS[index].title}
      </h2>

      {step === "paste" && (
        <PasteScreen key={project.message} busy={busy} error={error} initialMessage={project.message} onSubmit={analyse} />
      )}
      {step === "commit" && analysis && (
        <CommitScreen
          key={project.message}
          decisions={commitDecisions(analysis.decisions)}
          onDone={(answers) => store.dispatch({ type: "committed", answers })}
        />
      )}
      {step === "review" && analysis && points && (
        <ReviewScreen
          message={project.message}
          mode={project.replyPoints && project.reveal?.mode === "rules-only" ? "rules-only" : analysis.mode}
          points={points}
        />
      )}
      {step === "questions" &&
        (project.questions ?? outputs?.questions ? (
          <QuestionList
            questions={(project.questions ?? outputs?.questions)!}
            onChange={(questions) => store.dispatch({ type: "questions", questions })}
          />
        ) : (
          missing
        ))}
      {step === "reveal" && analysis && (
        <RevealScreen
          decisions={analysis.decisions}
          points={analysis.points}
          answers={project.answers}
          busy={busy}
          error={error}
          mismatches={project.reveal?.mismatches ?? null}
          mode={project.reveal?.mode}
          initialReply={project.reveal?.reply}
          offerSample={project.message === SAMPLE_MESSAGE}
          record={countRecord(saved.record)}
          onSubmitReply={compare}
        />
      )}
      {step === "start" && (
        <>
          {outputs?.brief ? (
            <BriefEditor
              fields={keepBriefEdits(outputs.brief, project.brief)}
              onChange={(brief) => store.dispatch({ type: "brief", brief })}
            />
          ) : (
            missing
          )}
          {outputs?.checklist ? (
            <Checklist
              items={keepChecklistEdits(outputs.checklist, project.checklist)}
              onChange={(checklist) => store.dispatch({ type: "checklist", checklist })}
            />
          ) : (
            missing
          )}
        </>
      )}

      {next && step !== "paste" && step !== "commit" && (
        <button type="button" className={primary} onClick={() => go(next.step)}>
          Next: {next.title}
        </button>
      )}

      {analysis && (
        <div className={card}>
          {confirmingDelete ? (
            <>
              <p id="delete-warning">
                Delete the saved project and private record from this browser? This cannot be undone.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={primary} onClick={deleteEverything}>
                  Yes, delete
                </button>
                <button
                  type="button"
                  autoFocus
                  aria-describedby="delete-warning"
                  className={button}
                  onClick={() => {
                    cancelled.current = true;
                    setConfirmingDelete(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <button ref={deleteButton} type="button" className={button} onClick={() => setConfirmingDelete(true)}>
              Delete everything
            </button>
          )}
        </div>
      )}
    </>
  );
}
