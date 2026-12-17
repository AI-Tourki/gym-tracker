"use server";

import { refresh } from "next/cache";
import { exerciseKey, MAX_PHOTO_BYTES, PHOTO_BUCKET, photoFormat, PROGRESS_BUCKET, publicPhotoUrl } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { buildWorkout, parseWorkouts, toDrafts, type DraftExercise, type Workout } from "@/lib/workouts";

// Every Server Action is a public HTTP endpoint: treat all arguments as untrusted.
// Who may touch which row is checked by the database (RLS), using the login in the cookies.
type ActionResult = { error?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IMPORT = 500;

// Runs the same rules as the form, but on the server, where they can't be skipped
function validate(id: string, date: unknown, drafts: unknown) {
  try {
    return buildWorkout(id, String(date), drafts as DraftExercise[]);
  } catch {
    return { ok: false as const, error: "That workout data isn't valid." };
  }
}

const toRow = ({ id, date, exercises }: Workout) => ({ id, date, exercises });

// Checks the (already shrunk) photo and stores it under a random name
async function storePhoto(bucket: string, photo: unknown): Promise<{ path: string } | { error: string }> {
  if (!(photo instanceof File)) return { error: "That file isn't a photo." };
  if (photo.size > MAX_PHOTO_BYTES) return { error: "That photo is too large." };

  const bytes = new Uint8Array(await photo.arrayBuffer());
  const format = photoFormat(bytes);
  if (!format) return { error: "That file isn't a photo." };

  const path = `${crypto.randomUUID()}.${format.extension}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: format.contentType });
  if (error) {
    console.error("Photo upload failed:", error.message);
    return { error: "Couldn't upload the photo. Try again." };
  }
  return { path };
}

// photoForm holds the optional progress photo under "photo"
export async function saveWorkout(date: unknown, drafts: unknown, photoForm?: FormData): Promise<ActionResult & { id?: string }> {
  const supabase = await createClient();

  const result = validate(crypto.randomUUID(), date, drafts);
  if (!result.ok) return { error: result.error };

  let photo_url: string | null = null;
  if (photoForm instanceof FormData) {
    const stored = await storePhoto(PROGRESS_BUCKET, photoForm.get("photo"));
    if ("error" in stored) return stored;
    photo_url = publicPhotoUrl(PROGRESS_BUCKET, stored.path);
  }

  const { error } = await supabase.from("workouts").insert({ ...toRow(result.workout), photo_url });
  if (error) {
    console.error("saveWorkout failed:", error.message);
    return { error: "Couldn't save. Check your connection and try again." };
  }
  refresh();
  return { id: result.workout.id };
}

// shortcut: the workout's photo file stays in storage and its link keeps working, delete it too when storing personal photos
export async function deleteWorkout(id: unknown): Promise<ActionResult> {
  const supabase = await createClient();
  if (typeof id !== "string" || !UUID.test(id)) return { error: "Unknown workout." };

  const { error } = await supabase.from("workouts").delete().eq("id", id);
  if (error) {
    console.error("deleteWorkout failed:", error.message);
    return { error: "Couldn't delete. Try again." };
  }
  refresh();
  return {};
}

// Saves one photo per exercise name; uploading again replaces it
export async function uploadExercisePhoto(formData: FormData): Promise<ActionResult> {
  const name = formData.get("name");
  const key = typeof name === "string" ? exerciseKey(name) : "";
  if (!key || key.length > 100) return { error: "Enter an exercise name (up to 100 letters) first." };

  const stored = await storePhoto(PHOTO_BUCKET, formData.get("photo"));
  if ("error" in stored) return stored;

  // shortcut: a replaced photo's old file stays in storage, clean up when the 1 GB free quota matters
  const supabase = await createClient();
  const { error } = await supabase
    .from("exercise_photos")
    .upsert({ exercise_key: key, path: stored.path }, { onConflict: "user_id,exercise_key" });
  if (error) {
    console.error("Saving photo link failed:", error.message);
    return { error: "Couldn't save the photo. Try again." };
  }
  refresh();
  return {};
}

// One-time upload of workouts saved by the old localStorage version
export async function importLocalWorkouts(raw: unknown): Promise<ActionResult & { imported?: number }> {
  const supabase = await createClient();

  const parsed = typeof raw === "string" ? parseWorkouts(raw) : null;
  if (parsed === null) return { error: "Saved local data is unreadable." };

  const rows = parsed.slice(0, MAX_IMPORT).flatMap((stored) => {
    const id = UUID.test(stored.id) ? stored.id : crypto.randomUUID();
    const result = validate(id, stored.date, toDrafts(stored));
    return result.ok ? [toRow(result.workout)] : [];
  });
  if (rows.length === 0) return { imported: 0 };

  // ignoreDuplicates makes a retried import safe: rows already uploaded are skipped
  const { error } = await supabase.from("workouts").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
  if (error) {
    console.error("importLocalWorkouts failed:", error.message);
    return { error: "Couldn't import local workouts." };
  }
  refresh();
  return { imported: rows.length };
}
