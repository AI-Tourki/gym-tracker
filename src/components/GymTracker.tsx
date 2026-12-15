"use client";

import { useSyncExternalStore, useTransition } from "react";
import { deleteWorkout, saveWorkout } from "@/app/actions";
import { WorkoutForm } from "@/components/WorkoutForm";
import { WorkoutHistory } from "@/components/WorkoutHistory";
import type { PhotoMap } from "@/lib/photos";
import type { DraftExercise, Workout } from "@/lib/workouts";

const subscribeNothing = () => () => {};

// Workouts come from the server (page.tsx); after each change the action refreshes the page
export function GymTracker({ workouts, photos }: { workouts: Workout[]; photos: PhotoMap }) {
  const [isDeleting, startDelete] = useTransition();
  // false on the server, true in the browser: "today" and date formatting depend on the user's
  // time zone and locale, so render them only in the browser to avoid a hydration mismatch
  const inBrowser = useSyncExternalStore(subscribeNothing, () => true, () => false);

  const handleSave = async (date: string, drafts: DraftExercise[], photo: Blob | null) => {
    try {
      if (!photo) return (await saveWorkout(date, drafts)).error;
      const photoForm = new FormData();
      photoForm.set("photo", photo);
      return (await saveWorkout(date, drafts, photoForm)).error;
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
        <WorkoutHistory workouts={workouts} photos={photos} onDelete={handleDelete} />
      </section>
    </div>
  );
}
