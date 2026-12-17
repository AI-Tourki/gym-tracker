"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { saveWorkout } from "@/app/actions";
import { ExerciseEditor } from "@/components/ExerciseEditor";
import { Loading } from "@/components/Feedback";
import { ProgressPhotoField } from "@/components/ProgressPhotoField";
import { newExercise, useWorkoutSession } from "@/components/WorkoutSession";
import { today } from "@/lib/format";
import { progressPhotoError, type PhotoMap } from "@/lib/photos";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { useInBrowser } from "@/lib/useInBrowser";
import { buildWorkout } from "@/lib/workouts";

export function WorkoutForm({ photos }: { photos: PhotoMap }) {
  const router = useRouter();
  const { exercises, setExercises, writeSummary } = useWorkoutSession();
  const inBrowser = useInBrowser();
  // Empty until the user picks a date, so a form left open overnight still means today
  const [pickedDate, setPickedDate] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();

  if (!inBrowser) return <Loading />;
  const date = pickedDate || today();

  const handlePhoto = (file: File | null) => {
    const problem = file && progressPhotoError(file);
    setError(problem ?? "");
    if (!problem) setPhoto(file);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Check here for instant feedback; the server runs the same check before saving
    const result = buildWorkout("preview", date, exercises);
    if (!result.ok) return setError(result.error);

    startSaving(async () => {
      let smallPhoto: Blob | null = null;
      try {
        if (photo) smallPhoto = await shrinkPhoto(photo);
      } catch (shrinkError) {
        console.warn("Photo rejected:", shrinkError);
        return setError("Couldn't open that photo. Please try a JPG or PNG.");
      }
      try {
        const photoForm = smallPhoto ? new FormData() : undefined;
        if (smallPhoto) photoForm?.set("photo", smallPhoto);
        const { id, error: saveError } = await saveWorkout(date, exercises, photoForm);
        // On failure the draft stays on screen so nothing typed is lost
        if (!id) return setError(saveError ?? "Couldn't save. Try again.");
        // Not awaited: the workout is saved, so the form must not wait for the AI
        void writeSummary(id);
      } catch (networkError) {
        console.error(networkError);
        return setError("Couldn't reach the server. Check your connection.");
      }
      setExercises([newExercise()]);
      setPhoto(null);
      setPickedDate("");
      setError("");
      router.push("/history");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="flex items-center justify-between gap-4 rounded-3xl bg-card p-4 pl-5">
        Date
        <input
          type="date"
          value={date}
          onChange={(e) => setPickedDate(e.target.value)}
          className="h-12 rounded-2xl bg-raised px-4 focus:outline-2 focus:outline-lime"
        />
      </label>

      {exercises.map((exercise) => (
        <ExerciseEditor
          key={exercise.id}
          exercise={exercise}
          photos={photos}
          onChange={(next) => setExercises((list) => list.map((e) => (e.id === next.id ? next : e)))}
          onRemove={() => setExercises((list) => list.filter((e) => e.id !== exercise.id))}
        />
      ))}

      <button
        type="button"
        onClick={() => setExercises((list) => [...list, newExercise()])}
        className="h-12 w-full rounded-full border border-dashed border-line hover:bg-card focus-visible:outline-2 focus-visible:outline-lime"
      >
        + Add exercise
      </button>

      <ProgressPhotoField photo={photo} disabled={isSaving} onChange={handlePhoto} />

      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="h-16 w-full rounded-full bg-lime text-xl font-semibold text-black hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-60"
      >
        {isSaving ? "Saving…" : "Save workout"}
      </button>
    </form>
  );
}
