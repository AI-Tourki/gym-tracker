import { connection } from "next/server";
import { toPhotoMap, type PhotoMap } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { parseWorkoutRows, type Workout } from "@/lib/workouts";

// Server only. Returns null when the workouts can't be loaded
// shortcut: every page loads all workouts, add a limit or per-page queries when there are hundreds
export async function loadGymData(): Promise<{ workouts: Workout[]; photos: PhotoMap } | null> {
  // Wait for a real visit: for a signed-in user, Supabase compares the login's expiry with the current time,
  // and Next.js doesn't allow reading the time while prerendering
  await connection();
  // Uses the login cookie, so RLS returns only this user's rows
  const supabase = await createClient();
  const [workouts, photos] = await Promise.all([
    supabase
      .from("workouts")
      .select("id, date, exercises, photo_url, summary")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("exercise_photos").select("exercise_key, path"),
  ]);

  if (workouts.error) {
    console.error("Loading workouts failed:", workouts.error.message);
    return null;
  }
  // Photos are extra: if they fail to load, the workout log still works
  if (photos.error) console.error("Loading photos failed:", photos.error.message);

  return { workouts: parseWorkoutRows(workouts.data), photos: toPhotoMap(photos.data ?? []) };
}
