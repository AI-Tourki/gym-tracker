"use client";

import { useState, type FormEvent } from "react";
import { ExerciseEditor } from "@/components/ExerciseEditor";
import { buildWorkout, type DraftExercise, type Workout } from "@/lib/workouts";

// "en-CA" formats as YYYY-MM-DD in the user's own time zone (toISOString would use UTC)
const today = () => new Date().toLocaleDateString("en-CA");
const newExercise = (): DraftExercise => ({ id: crypto.randomUUID(), name: "", sets: [{ reps: "", weight: "" }] });

export function WorkoutForm({ onSave }: { onSave: (workout: Workout) => void }) {
  const [date, setDate] = useState(today);
  const [exercises, setExercises] = useState<DraftExercise[]>(() => [newExercise()]);
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = buildWorkout(crypto.randomUUID(), date, exercises);
    if (!result.ok) return setError(result.error);
    try {
      onSave(result.workout);
    } catch (saveError) {
      // Keep the draft on screen so nothing typed is lost
      console.error(saveError);
      return setError("Couldn't save. Your browser storage may be full or blocked.");
    }
    setExercises([newExercise()]);
    setError("");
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

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="h-12 w-full rounded-lg bg-emerald-700 font-semibold text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
      >
        Save workout
      </button>
    </form>
  );
}
