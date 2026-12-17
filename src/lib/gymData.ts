import type { SupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { toPhotoMap, type PhotoMap } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { parseWorkoutRows, type Workout } from "@/lib/workouts";

// Names the owner because RLS alone isn't enough: it lets admins read everyone's workouts
export async function loadWorkouts(supabase: SupabaseClient, userId: string): Promise<Workout[] | null> {
  const { data, error } = await supabase
    .from("workouts")
    .select("id, date, exercises, photo_url, summary")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (!error) return parseWorkoutRows(data);
  console.error("Loading workouts failed:", error.message);
  return null;
}

// Server only. Returns null when the workouts can't be loaded
// shortcut: every page loads all workouts, add a limit or per-page queries when there are hundreds
export async function loadGymData(): Promise<{ workouts: Workout[]; photos: PhotoMap } | null> {
  // Wait for a real visit: for a signed-in user, Supabase compares the login's expiry with the current time,
  // and Next.js doesn't allow reading the time while prerendering
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const [workouts, photos] = await Promise.all([
    loadWorkouts(supabase, data.claims.sub),
    supabase.from("exercise_photos").select("exercise_key, path"),
  ]);

  if (!workouts) return null;
  // Photos are extra: if they fail to load, the workout log still works
  if (photos.error) console.error("Loading photos failed:", photos.error.message);

  return { workouts, photos: toPhotoMap(photos.data ?? []) };
}
