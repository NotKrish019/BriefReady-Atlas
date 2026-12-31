"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { displayFont } from "@/components/ui/font";
import { buzz } from "@/components/ui/haptics";
import { Icon } from "@/components/ui/Icon";
import { TopBar } from "@/components/ui/TopBar";
import { BriefEditor } from "@/features/brief/BriefEditor";
import { Checklist } from "@/features/checklist/Checklist";
import { CommitScreen } from "@/features/commit/CommitScreen";
import { PasteScreen } from "@/features/paste/PasteScreen";
import { QuestionList } from "@/features/questions/QuestionList";
import { RevealScreen } from "@/features/reveal/RevealScreen";
import { ReviewScreen } from "@/features/review/ReviewScreen";
import { WelcomeScreen } from "@/features/welcome/WelcomeScreen";
import { SAMPLE_MESSAGE } from "@/shared/sample";
import { compareReply } from "./compare-reply";
import { canOpen, commitDecisions, type Step } from "./flow";
import { keepBriefEdits, keepChecklistEdits } from "./keep-edits";
import { liveServices, sampleServices } from "./services";
import { countRecord, createStore, recordMismatches, type Store } from "./store";
import { alert } from "./styles";

const liveStore = createStore("briefready:v1", () => window.localStorage);
const sampleStore = createStore("briefready:sample:v1", () => window.localStorage);

const STEPS: { step: Step; title: string }[] = [
  { step: "paste", title: "Paste" },
  { step: "commit", title: "Commit" },
  { step: "review", title: "Review" },
  { step: "questions", title: "Ask" },
  { step: "reveal", title: "Reveal" },
  { step: "brief", title: "Brief" },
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
    <main className={`${displayFont.className} flex w-full flex-1 flex-col`}>
      {saved ? (
        <Flow store={store} saved={saved} sample={sample} />
      ) : (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-sky px-6">
          <div className="grid size-32 place-items-center rounded-full border-[3px] border-foreground bg-highlight shadow-pop">
            <span className="sr-only">Loading BriefReady…</span>
          </div>
        </div>
      )}
    </main>
  );
}

function Flow({ store, saved, sample }: { store: Store; saved: ReturnType<Store["get"]>; sample: boolean }) {
  const services = sample ? sampleServices : liveServices;
  const { project } = saved;
  const { step, analysis } = project;
  const [entered, setEntered] = useState(false);
  const [freshPaste, setFreshPaste] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Bumped by each new request and by delete, so a late answer is ignored.
  const request = useRef(0);
  // Set at once, unlike busy, so a second submit cannot spend another AI call.
  const inFlight = useRef(false);
  const screen = useRef<HTMLDivElement>(null);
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
      const heading = screen.current?.querySelector("h2");
      heading?.setAttribute("tabindex", "-1");
      // Focused for screen readers. A heading is not a control, so it needs no ring.
      heading?.style.setProperty("outline", "none");
      heading?.focus({ preventScroll: true });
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
    if (next !== "paste") setFreshPaste(false);
    store.dispatch({ type: "go", step: next });
  }

  function startNewBrief() {
    setError(null);
    setFreshPaste(true);
    store.dispatch({ type: "go", step: "paste" });
  }

  async function run(work: (stale: () => boolean) => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    const mine = ++request.current;
    const stale = () => mine !== request.current;
    setBusy(true);
    setError(null);
    try {
      await work(stale);
    } catch (problem) {
      if (!stale()) setError(problem instanceof Error ? problem.message : "Something went wrong.");
    } finally {
      if (!stale()) {
        inFlight.current = false;
        setBusy(false);
      }
    }
  }

  const analyse = (message: string) =>
    run(async (stale) => {
      // Reuse the saved AI review of the same message. A rules-only one is tried again.
      const reuse = project.message === message && analysis?.mode === "ai" ? analysis : null;
      const result = reuse ?? (await services.analyse(message));
      if (!stale()) {
        setFreshPaste(false);
        store.dispatch({ type: "analysed", message, analysis: result });
      }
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
    inFlight.current = false;
    liveStore.deleteEverything();
    sampleStore.deleteEverything();
    setBusy(false);
    setFreshPaste(false);
    setError(null);
    setConfirmingDelete(false);
  }

  const index = STEPS.findIndex((s) => s.step === step);
  const next = STEPS.slice(index + 1).find((s) => canOpen(project, s.step));
  const previous = STEPS.slice(0, index).findLast((s) => canOpen(project, s.step));
  const reviewMode =
    project.replyPoints && project.reveal?.mode === "rules-only" ? "rules-only" : (analysis?.mode ?? "ai");
  const missing = <p className={alert}>This part could not be worked out yet.</p>;

  if (!entered) {
    return (
      <WelcomeScreen
        hasSaved={Boolean(analysis)}
        onStart={() => {
          setEntered(true);
          startNewBrief();
        }}
        onContinue={() => setEntered(true)}
      />
    );
  }

  return (
    <>
      <TopBar steps={STEPS.map((s) => s.title)} current={index} />
      {sample && (
        <p className={`${alert} mx-4 mt-3`}>Sample data mode: invented results, not an AI reading.</p>
      )}

      <div ref={screen} className="flex-1 bg-surface">
      {step === "paste" && (
        <PasteScreen
          key={freshPaste ? "fresh-paste" : project.message}
          busy={busy}
          error={error}
          initialMessage={freshPaste ? "" : project.message}
          onSubmit={analyse}
        />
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
          mode={reviewMode}
          points={points}
        />
      )}
      {step === "questions" &&
        (project.questions ?? outputs?.questions ? (
          <QuestionList
            questions={(project.questions ?? outputs?.questions)!}
            onChange={(questions) => store.dispatch({ type: "questions", questions })}
            mode={reviewMode}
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
      {step === "brief" &&
        (outputs?.brief ? (
          <BriefEditor
            fields={keepBriefEdits(outputs.brief, project.brief)}
            onChange={(brief) => store.dispatch({ type: "brief", brief })}
          />
        ) : (
          missing
        ))}
      {step === "start" &&
        (outputs?.checklist ? (
          <Checklist
            items={keepChecklistEdits(outputs.checklist, project.checklist)}
            onChange={(checklist) => store.dispatch({ type: "checklist", checklist })}
            decisions={analysis?.decisions}
          />
        ) : (
          missing
        ))}

      </div>

      <footer className="mt-auto w-full border-t-2 border-line bg-surface px-5 py-6 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          {/* The plan keeps the client's words at hand. Commit is left out: it is answered from memory. */}
          {analysis && !["paste", "commit", "review"].includes(step) && (
            <details className="rounded-card border-[2px] border-line bg-surface px-4 py-2">
              <summary className="min-h-11 cursor-pointer content-center font-bold">Client&apos;s message</summary>
              <p className="pt-1 pb-2 break-words whitespace-pre-wrap">{project.message}</p>
            </details>
          )}
          {(previous || (next && step !== "commit") || step === "start") && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {previous && (
                  <Button variant="secondary" onClick={() => go(previous.step)}>
                    Back: {previous.title}
                  </Button>
                )}
              </div>
              <div>
                {next && step !== "commit" ? (
                  // From Paste this returns to the saved project. Submitting the message again would drop the reply.
                  <Button variant={step === "paste" ? "secondary" : "primary"} onClick={() => go(next.step)}>
                    {step === "paste" ? "Continue" : "Next"}: {next.title}
                  </Button>
                ) : (
                  step === "start" && (
                    <Button onClick={startNewBrief}>
                      Start a new brief
                    </Button>
                  )
                )}
              </div>
            </div>
          )}

          {analysis && (
            <div className="flex justify-center">
              {confirmingDelete ? (
                <div className="relative mt-4 w-full max-w-md animate-bubble rounded-card border-[2.5px] border-danger bg-missing-soft px-6 pt-9 pb-5 text-center shadow-[0_5px_0_var(--danger)]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-6 left-1/2 -ml-6 grid size-12 animate-stamp place-items-center rounded-full border-[2.5px] border-danger bg-danger text-surface shadow-sm"
                  >
                    <Icon name="trash" className="size-5" />
                  </span>
                  <h3 className="text-xl font-extrabold tracking-tight text-foreground">
                    Delete everything?
                  </h3>
                  <p id="delete-warning" className="mt-1.5 text-sm leading-snug text-foreground-soft">
                    This clears your saved project and private record from this browser. It cannot be undone.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <Button
                      variant="danger"
                      onClick={() => {
                        buzz("tap");
                        deleteEverything();
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="trash" className="size-4" />
                        Yes, delete
                      </span>
                    </Button>
                    <Button
                      variant="secondary"
                      autoFocus
                      aria-describedby="delete-warning"
                      onClick={() => {
                        buzz("tap");
                        cancelled.current = true;
                        setConfirmingDelete(false);
                      }}
                    >
                      Keep my brief
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  ref={deleteButton}
                  type="button"
                  onClick={() => {
                    buzz("tap");
                    setConfirmingDelete(true);
                  }}
                  className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[2px] border-foreground/20 bg-surface px-4.5 py-2 text-sm font-bold text-muted transition duration-200 ease-spring hover:-translate-y-0.5 hover:border-danger hover:bg-missing-soft hover:text-danger hover:shadow-[0_3px_0_var(--danger)] active:translate-y-0.5 active:shadow-none active:duration-75"
                >
                  <Icon
                    name="trash"
                    className="size-4 transition-transform duration-200 ease-spring group-hover:-rotate-12"
                  />
                  Delete everything
                </button>
              )}
            </div>
          )}
        </div>
      </footer>
    </>
  );
}
