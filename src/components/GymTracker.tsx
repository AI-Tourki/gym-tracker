"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { deleteWorkout, saveWorkout } from "@/app/actions";
import { WorkoutForm } from "@/components/WorkoutForm";
import { WorkoutHistory } from "@/components/WorkoutHistory";
import type { SummaryState } from "@/components/WorkoutSummary";
import type { PhotoMap } from "@/lib/photos";
import { requestSummary } from "@/lib/requestSummary";
import type { DraftExercise, Workout } from "@/lib/workouts";

const subscribeNothing = () => () => {};

// Workouts come from the server (page.tsx); after each change the action refreshes the page
export function GymTracker({ workouts, photos }: { workouts: Workout[]; photos: PhotoMap }) {
  const [isDeleting, startDelete] = useTransition();
  // By workout id, for summaries requested since the page loaded
  const [summaries, setSummaries] = useState<Record<string, SummaryState>>({});
  // false on the server, true in the browser: "today" and date formatting depend on the user's
  // time zone and locale, so render them only in the browser to avoid a hydration mismatch
  const inBrowser = useSyncExternalStore(subscribeNothing, () => true, () => false);

  const writeSummary = async (id: string) => {
    const update = (state: SummaryState) => setSummaries((all) => ({ ...all, [id]: state }));
    update({ status: "writing" });
    try {
      update({ status: "done", text: await requestSummary(id) });
    } catch (error) {
      console.warn(error);
      update({ status: "failed" });
    }
  };

  const handleSave = async (date: string, drafts: DraftExercise[], photo: Blob | null) => {
    try {
      const photoForm = photo ? new FormData() : undefined;
      if (photo) photoForm?.set("photo", photo);
      const { id, error } = await saveWorkout(date, drafts, photoForm);
      // Not awaited: the workout is saved, so the form must not wait for the AI
      if (id) void writeSummary(id);
      return error;
    } catch (error) {
      console.error(error);
      return "Couldn't reach the server. Check your connection.";
    }
  };

  const handleDelete = (id: string) =>
    startDelete(async () => {
      try {
        const { error } = await deleteWorkout(id);
        if (error) alert(error);
      } catch (error) {
        console.error(error);
        alert("Couldn't reach the server. Check your connection.");
      }
    });

  if (!inBrowser) {
    return <div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-white shadow-sm" />;
  }

  return (
    <div className="space-y-8">
      <WorkoutForm photos={photos} onSave={handleSave} />
      <section className="space-y-4" aria-busy={isDeleting}>
        <h2 className="text-xl font-semibold">History</h2>
        <WorkoutHistory
          workouts={workouts}
          photos={photos}
          summaries={summaries}
          onRetrySummary={writeSummary}
          onDelete={handleDelete}
        />
      </section>
    </div>
  );
}
