"use client";

import { Cover } from "@/components/Cover";
import { ExerciseList } from "@/components/ExerciseList";
import { Loading } from "@/components/Feedback";
import { WorkoutSummary } from "@/components/WorkoutSummary";
import { formatDate, formatVolume } from "@/lib/format";
import type { PhotoMap } from "@/lib/photos";
import { exerciseTotals } from "@/lib/stats";
import { useInBrowser } from "@/lib/useInBrowser";
import { coverUrl, type Workout } from "@/lib/workouts";

export function WorkoutDetails({ workout, photos }: { workout: Workout; photos: PhotoMap }) {
  const inBrowser = useInBrowser();
  if (!inBrowser) return <Loading />;

  const cover = coverUrl(workout, photos);
  const { sets, volume } = exerciseTotals(workout.exercises);
  const tiles = [
    { label: "Exercises", value: String(workout.exercises.length) },
    { label: "Sets", value: String(sets) },
    { label: "Lifted", value: formatVolume(volume) },
  ];

  return (
    <div className="space-y-6">
      <div className={`relative -mx-4 overflow-hidden md:mx-0 md:rounded-3xl ${cover ? "h-72 md:h-96" : "h-32"}`}>
        <Cover url={cover} sizes="(min-width: 768px) 672px, 100vw" />
        <p className="absolute inset-x-4 bottom-4 text-2xl font-medium">
          {formatDate(workout.date, { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {tiles.map(({ label, value }) => (
          <div key={label} className="min-w-0 rounded-3xl bg-card p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-lg font-medium text-lime">{value}</dd>
          </div>
        ))}
      </dl>

      <WorkoutSummary workout={workout} />

      <section className="rounded-3xl bg-card p-5">
        <h2 className="mb-4 text-xl">Exercises</h2>
        <ExerciseList exercises={workout.exercises} photos={photos} />
      </section>
    </div>
  );
}
