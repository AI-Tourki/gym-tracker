"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cover } from "@/components/Cover";
import { Loading } from "@/components/Feedback";
import { SignOutButton } from "@/components/SignOutButton";
import { WeekCard } from "@/components/WeekCard";
import { useWorkoutSession } from "@/components/WorkoutSession";
import { formatDate, today } from "@/lib/format";
import type { PhotoMap } from "@/lib/photos";
import { listExercises, weekTotals } from "@/lib/stats";
import { useInBrowser } from "@/lib/useInBrowser";
import { coverUrl, type Workout } from "@/lib/workouts";

// Swipes sideways on phones, becomes a grid on larger screens
const row = "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:overflow-visible md:px-0";
const card = "relative shrink-0 snap-start overflow-hidden rounded-3xl text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime";

export function HomeScreen({ workouts, photos, isAdmin }: { workouts: Workout[]; photos: PhotoMap; isAdmin: boolean }) {
  const router = useRouter();
  const { startExercise } = useWorkoutSession();
  const inBrowser = useInBrowser();
  if (!inBrowser) return <Loading />;

  const exercises = listExercises(workouts, photos).slice(0, 10);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-muted">Ready to work out?</p>
          <h1 className="text-2xl font-medium">{formatDate(today(), { weekday: "long", day: "numeric", month: "long" })}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="flex h-11 items-center rounded-full bg-card px-4 text-sm text-lime hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
            >
              Admin
            </Link>
          )}
          <SignOutButton />
        </div>
      </header>

      <WeekCard {...weekTotals(workouts, today())} />

      {exercises.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl">Your exercises</h2>
          <ul className={`${row} md:grid-cols-5`}>
            {exercises.map(({ key, name, photoUrl }) => (
              <li key={key} className="shrink-0">
                <button
                  type="button"
                  aria-label={`Log ${name}`}
                  onClick={() => {
                    startExercise(name);
                    router.push("/log");
                  }}
                  className={`${card} block h-32 w-32 md:w-full`}
                >
                  <Cover url={photoUrl} sizes="(min-width: 768px) 20vw, 128px" />
                  <span className="absolute inset-x-3 bottom-3 line-clamp-2 first-letter:uppercase">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl">Recent workouts</h2>
          {workouts.length > 0 && (
            <Link href="/history" className="flex h-11 items-center text-sm text-muted hover:text-white">
              See all
            </Link>
          )}
        </div>
        {workouts.length === 0 ? (
          <div className="rounded-3xl bg-card p-6">
            <p className="text-muted">No workouts yet.</p>
            <Link href="/log" className="mt-4 flex h-14 items-center justify-center rounded-full bg-lime text-lg font-semibold text-black">
              Log your first workout
            </Link>
          </div>
        ) : (
          <div className={`${row} md:grid-cols-2`}>
            {workouts.slice(0, 4).map((workout) => (
              <Link key={workout.id} href={`/workouts/${workout.id}`} className={`${card} h-48 w-[85%] md:w-full`}>
                <Cover url={coverUrl(workout, photos)} sizes="(min-width: 768px) 50vw, 85vw" />
                <span className="absolute inset-x-4 bottom-4">
                  <span className="block text-sm">{formatDate(workout.date, { day: "numeric", month: "long" })}</span>
                  <span className="line-clamp-2 text-2xl font-medium">
                    {workout.exercises.map((exercise) => exercise.name).join(", ")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
