"use client";

import { BriefEditor } from "@/features/brief/BriefEditor";
import { Checklist } from "@/features/checklist/Checklist";
import { CommitScreen } from "@/features/commit/CommitScreen";
import { PasteScreen } from "@/features/paste/PasteScreen";
import { QuestionList } from "@/features/questions/QuestionList";
import { RevealScreen } from "@/features/reveal/RevealScreen";
import { ReviewScreen } from "@/features/review/ReviewScreen";
import {
  SAMPLE_ANALYSIS, SAMPLE_BRIEF, SAMPLE_CHECKLIST, SAMPLE_COMMIT_ANSWERS, SAMPLE_MESSAGE,
  SAMPLE_MISMATCHES, SAMPLE_QUESTIONS,
} from "@/shared/sample";

const ignore = () => {};

/**
 * Phase 0: every screen on one page with sample data, so each owner can see
 * their own part. Krish replaces this with the real step-by-step flow.
 */
export function BriefReadyApp() {
  const { decisions, mode, points } = SAMPLE_ANALYSIS;
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">BriefReady</h1>
      <p>Phase 0 build, showing sample data only.</p>
      <PasteScreen busy={false} error={null} onSubmit={ignore} />
      <CommitScreen decisions={decisions} onDone={ignore} />
      <ReviewScreen message={SAMPLE_MESSAGE} mode={mode} points={points} />
      <QuestionList questions={SAMPLE_QUESTIONS} onChange={ignore} />
      <RevealScreen
        decisions={decisions}
        answers={SAMPLE_COMMIT_ANSWERS}
        busy={false}
        error={null}
        mismatches={SAMPLE_MISMATCHES}
        onSubmitReply={ignore}
      />
      <BriefEditor fields={SAMPLE_BRIEF} onChange={ignore} />
      <Checklist items={SAMPLE_CHECKLIST} onChange={ignore} />
    </main>
  );
}
