"use client";

import { PhotoButton } from "@/components/PhotoButton";
import type { PhotoMap } from "@/lib/photos";
import type { DraftExercise, DraftSet } from "@/lib/workouts";

type Props = {
  exercise: DraftExercise;
  photos: PhotoMap;
  onChange: (next: DraftExercise) => void;
  onRemove: () => void;
};

const input =
  "h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600";

export function ExerciseEditor({ exercise, photos, onChange, onRemove }: Props) {
  const updateSet = (index: number, patch: Partial<DraftSet>) =>
    onChange({ ...exercise, sets: exercise.sets.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  // Copy the last set so repeating the same weight takes one tap
  const addSet = () => {
    const last = exercise.sets.at(-1) ?? { reps: "", weight: "" };
    onChange({ ...exercise, sets: [...exercise.sets, { ...last }] });
  };

  return (
    <fieldset className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <legend className="sr-only">Exercise</legend>
      <div className="flex gap-2">
        <input
          className={input}
          placeholder="Exercise, e.g. Squat"
          aria-label="Exercise name"
          value={exercise.name}
          onChange={(e) => onChange({ ...exercise, name: e.target.value })}
        />
        <button
          type="button"
          onClick={onRemove}
          className="h-11 shrink-0 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50"
        >
          Remove
        </button>
      </div>

      <PhotoButton name={exercise.name} photos={photos} />

      <ol className="mt-3 space-y-2">
        {exercise.sets.map((set, index) => (
          <li key={index} className="flex items-center gap-2">
            <span className="w-12 shrink-0 text-sm text-zinc-500">Set {index + 1}</span>
            <input
              className={input}
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="Reps"
              aria-label={`Set ${index + 1} reps`}
              value={set.reps}
              onChange={(e) => updateSet(index, { reps: e.target.value })}
            />
            <input
              className={input}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="kg"
              aria-label={`Set ${index + 1} weight in kg`}
              value={set.weight}
              onChange={(e) => updateSet(index, { weight: e.target.value })}
            />
            <button
              type="button"
              aria-label={`Delete set ${index + 1}`}
              onClick={() => onChange({ ...exercise, sets: exercise.sets.filter((_, i) => i !== index) })}
              className="h-11 w-11 shrink-0 rounded-lg text-zinc-500 hover:bg-zinc-200"
            >
              ✕
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={addSet}
        className="mt-3 h-11 rounded-lg px-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
      >
        + Add set
      </button>
    </fieldset>
  );
}
