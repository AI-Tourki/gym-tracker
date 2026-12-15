import { connection } from "next/server";
import { Suspense } from "react";
import { GymTracker } from "@/components/GymTracker";
import { LocalImport } from "@/components/LocalImport";
import { toPhotoMap } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { parseWorkoutRows } from "@/lib/workouts";

// The shell is prerendered; the shared workout log streams in inside Suspense
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Gym Tracker</h1>
      <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-white shadow-sm" />}>
        <Workouts />
      </Suspense>
    </main>
  );
}

async function Workouts() {
  // Read fresh data on every visit instead of baking build-time rows into the page
  await connection();
  const supabase = createClient();
  const [{ data: rows, error }, photos] = await Promise.all([
    supabase
      .from("workouts")
      .select("id, date, exercises, photo_url, summary")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("exercise_photos").select("exercise_key, path"),
  ]);

  if (error) {
    console.error("Loading workouts failed:", error.message);
    return (
      <p role="alert" className="rounded-2xl bg-white p-6 text-red-700 shadow-sm">
        Couldn&apos;t load workouts. Refresh to try again.
      </p>
    );
  }

  // Photos are extra: if they fail to load, the workout log still works
  if (photos.error) console.error("Loading photos failed:", photos.error.message);

  return (
    <>
      <LocalImport />
      <GymTracker workouts={parseWorkoutRows(rows)} photos={toPhotoMap(photos.data ?? [])} />
    </>
  );
}
