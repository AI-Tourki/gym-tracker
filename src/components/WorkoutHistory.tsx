"use client";

import { PhotoThumbnail } from "@/components/PhotoThumbnail";
import { WorkoutSummary, type SummaryState } from "@/components/WorkoutSummary";
import { exerciseKey, type PhotoMap } from "@/lib/photos";
import type { Workout } from "@/lib/workouts";

type Props = {
  workouts: Workout[];
  photos: PhotoMap;
  summaries: Record<string, SummaryState>;
  onRetrySummary: (id: string) => void;
  onDelete: (id: string) => void;
};

// Parse as a local date: new Date("2026-12-13") would be UTC midnight and can show the day before
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const formatSet = ({ reps, weight }: { reps: number; weight: number }) =>
  weight === 0 ? `${reps}` : `${reps}×${weight}kg`;

export function WorkoutHistory({ workouts, photos, summaries, onRetrySummary, onDelete }: Props) {
  if (workouts.length === 0) {
    return <p className="rounded-2xl bg-white p-6 text-zinc-500 shadow-sm">No workouts yet. Log your first one above.</p>;
  }

  return (
    <ul className="space-y-4">
      {workouts.map((workout) => (
        <li key={workout.id} className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-semibold">{formatDate(workout.date)}</h3>
            <button
              type="button"
              onClick={() => {
                if (confirm("Delete this workout? This can't be undone.")) onDelete(workout.id);
              }}
              className="h-11 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
          {workout.photoUrl && <PhotoThumbnail url={workout.photoUrl} name="Progress photo" />}
          <ul className="mt-2 space-y-1 text-sm">
            {workout.exercises.map((exercise) => {
              const url = photos.get(exerciseKey(exercise.name));
              return (
                <li key={exercise.id} className="flex items-center gap-3">
                  {url && <PhotoThumbnail url={url} name={exercise.name} />}
                  <p>
                    <span className="font-medium">{exercise.name}</span>
                    <span className="text-zinc-600">: {exercise.sets.map(formatSet).join(", ")}</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <WorkoutSummary
            saved={workout.summary}
            state={summaries[workout.id]}
            onRetry={() => onRetrySummary(workout.id)}
          />
        </li>
      ))}
    </ul>
  );
}
