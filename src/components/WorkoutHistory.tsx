"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteWorkout } from "@/app/actions";
import { ExerciseList } from "@/components/ExerciseList";
import { Loading } from "@/components/Feedback";
import { PhotoThumbnail } from "@/components/PhotoThumbnail";
import { WorkoutSummary } from "@/components/WorkoutSummary";
import { formatDate } from "@/lib/format";
import type { PhotoMap } from "@/lib/photos";
import { useInBrowser } from "@/lib/useInBrowser";
import type { Workout } from "@/lib/workouts";

type Props = { workouts: Workout[]; photos: PhotoMap; readOnly?: boolean };

export function WorkoutHistory({ workouts, photos, readOnly = false }: Props) {
  const [isDeleting, startDelete] = useTransition();
  const inBrowser = useInBrowser();
  if (!inBrowser) return <Loading />;

  const handleDelete = (id: string) => {
    if (!confirm("Delete this workout? This can't be undone.")) return;
    startDelete(async () => {
      try {
        const { error } = await deleteWorkout(id);
        if (error) alert(error);
      } catch (error) {
        console.error(error);
        alert("Couldn't reach the server. Check your connection.");
      }
    });
  };

  if (workouts.length === 0) return <p className="rounded-3xl bg-card p-6 text-muted">No workouts yet.</p>;

  return (
    <ul aria-busy={isDeleting} className="grid items-start gap-4 md:grid-cols-2">
      {workouts.map((workout) => (
        <li key={workout.id} className="min-w-0 space-y-4 rounded-3xl bg-card p-5">
          <div className="flex items-center gap-3">
            {workout.photoUrl && <PhotoThumbnail url={workout.photoUrl} name="Progress photo" />}
            <h2 className="flex-1 text-lg font-medium">
              {formatDate(workout.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </h2>
          </div>
          <ExerciseList exercises={workout.exercises} photos={photos} />
          <WorkoutSummary workout={workout} />
          {!readOnly && (
            <div className="flex justify-between">
              <Link
                href={`/workouts/${workout.id}`}
                className="-ml-3 flex h-11 items-center rounded-full px-3 text-sm text-lime hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
              >
                Details
              </Link>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => handleDelete(workout.id)}
                className="-mr-3 h-11 rounded-full px-3 text-sm text-red-400 hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
              >
                Delete
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
