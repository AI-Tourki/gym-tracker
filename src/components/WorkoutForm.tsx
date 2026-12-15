"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ExerciseEditor } from "@/components/ExerciseEditor";
import { ProgressPhotoField } from "@/components/ProgressPhotoField";
import { progressPhotoError, type PhotoMap } from "@/lib/photos";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { buildWorkout, type DraftExercise } from "@/lib/workouts";

// "en-CA" formats as YYYY-MM-DD in the user's own time zone (toISOString would use UTC)
const today = () => new Date().toLocaleDateString("en-CA");
const newExercise = (): DraftExercise => ({ id: crypto.randomUUID(), name: "", sets: [{ reps: "", weight: "" }] });

// onSave resolves to an error message, or undefined when the workout was saved
type Props = {
  photos: PhotoMap;
  onSave: (date: string, drafts: DraftExercise[], photo: Blob | null) => Promise<string | undefined>;
};

export function WorkoutForm({ photos, onSave }: Props) {
  const [date, setDate] = useState(today);
  const [exercises, setExercises] = useState<DraftExercise[]>(() => [newExercise()]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();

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
      const saveError = await onSave(date, exercises, smallPhoto);
      // On failure the draft stays on screen so nothing typed is lost
      if (saveError) return setError(saveError);
      setExercises([newExercise()]);
      setPhoto(null);
      setError("");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Log workout</h2>
        <input
          type="date"
          aria-label="Workout date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-11 rounded-lg border border-zinc-300 px-3 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
      </div>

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
        className="h-11 w-full rounded-lg border border-dashed border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
      >
        + Add exercise
      </button>

      <ProgressPhotoField photo={photo} disabled={isSaving} onChange={handlePhoto} />

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="h-12 w-full rounded-lg bg-emerald-700 font-semibold text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-60"
      >
        {isSaving ? "Saving…" : "Save workout"}
      </button>
    </form>
  );
}
