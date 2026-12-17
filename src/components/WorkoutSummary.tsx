"use client";

import { useWorkoutSession } from "@/components/WorkoutSession";
import type { Workout } from "@/lib/workouts";

// The summary comes from the database, or from the session when it was requested since the page loaded
export function WorkoutSummary({ workout }: { workout: Workout }) {
  const { summaries, writeSummary } = useWorkoutSession();
  const state = summaries[workout.id];
  const text = workout.summary ?? (state?.status === "done" ? state.text : undefined);
  if (!text && !state) return null;

  return (
    <div role="status" className="rounded-2xl bg-raised p-4">
      {text ? (
        <p className="whitespace-pre-line leading-relaxed">{text}</p>
      ) : state?.status === "writing" ? (
        <p className="text-lime">Writing your summary…</p>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <p>Your workout is saved, but the summary couldn&apos;t be written.</p>
          <button
            type="button"
            onClick={() => void writeSummary(workout.id)}
            className="h-11 shrink-0 rounded-full px-3 font-medium text-lime hover:bg-card focus-visible:outline-2 focus-visible:outline-lime"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
