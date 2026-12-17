import { exerciseKey, type PhotoMap } from "./photos";

export type WorkoutSet = { reps: number; weight: number };
export type Exercise = { id: string; name: string; sets: WorkoutSet[] };
// date is "YYYY-MM-DD" from <input type="date">: no time zone, sorts as a string
export type Workout = { id: string; date: string; exercises: Exercise[]; photoUrl?: string; summary?: string };

// The form keeps inputs as strings so a field can be empty while typing
export type DraftSet = { reps: string; weight: string };
export type DraftExercise = { id: string; name: string; sets: DraftSet[] };

type BuildResult = { ok: true; workout: Workout } | { ok: false; error: string };

export function buildWorkout(id: string, date: string, drafts: DraftExercise[]): BuildResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "Pick a date." };
  if (drafts.length === 0) return { ok: false, error: "Add at least one exercise." };

  const exercises: Exercise[] = [];
  for (const draft of drafts) {
    const name = draft.name.trim();
    if (!name) return { ok: false, error: "Every exercise needs a name." };
    if (draft.sets.length === 0) return { ok: false, error: `Add a set to ${name}.` };

    const sets: WorkoutSet[] = [];
    for (const set of draft.sets) {
      const reps = Number(set.reps);
      // Empty weight means bodyweight
      const weight = set.weight.trim() === "" ? 0 : Number(set.weight);
      if (!Number.isInteger(reps) || reps < 1) {
        return { ok: false, error: `Reps in ${name} must be a whole number of 1 or more.` };
      }
      if (!Number.isFinite(weight) || weight < 0) {
        return { ok: false, error: `Weight in ${name} can't be negative.` };
      }
      sets.push({ reps, weight });
    }
    // Server Actions receive whatever the client sends, so don't trust the draft id's type
    const id = typeof draft.id === "string" ? draft.id : crypto.randomUUID();
    exercises.push({ id, name, sets });
  }
  return { ok: true, workout: { id, date, exercises } };
}

function isWorkout(value: unknown): value is Workout {
  if (typeof value !== "object" || value === null) return false;
  const w = value as Workout;
  return (
    typeof w.id === "string" &&
    typeof w.date === "string" &&
    Array.isArray(w.exercises) &&
    w.exercises.every(
      (e) =>
        typeof e?.id === "string" &&
        typeof e.name === "string" &&
        Array.isArray(e.sets) &&
        e.sets.every((s) => typeof s?.reps === "number" && typeof s.weight === "number"),
    )
  );
}

// Rows from the workouts table; jsonb comes back untyped, so check it before rendering
export function parseWorkoutRows(rows: unknown[]): Workout[] {
  return rows.filter(isWorkout).map((row) => {
    const { photo_url, summary } = row as { photo_url?: unknown; summary?: unknown };
    const { id, date, exercises } = row;
    return {
      id,
      date,
      exercises,
      photoUrl: typeof photo_url === "string" ? photo_url : undefined,
      summary: typeof summary === "string" ? summary : undefined,
    };
  });
}

// The workout's own progress photo, or else the first exercise photo it has
export function coverUrl(workout: Workout, photos: PhotoMap): string | undefined {
  return workout.photoUrl ?? workout.exercises.map((e) => photos.get(exerciseKey(e.name))).find(Boolean);
}

// Turn a stored workout back into form drafts so it goes through the same rules as new input
export function toDrafts(workout: Workout): DraftExercise[] {
  return workout.exercises.map((e) => ({
    id: e.id,
    name: e.name,
    sets: e.sets.map((s) => ({ reps: String(s.reps), weight: String(s.weight) })),
  }));
}

// localStorage can hold anything (old versions, manual edits), so check before trusting it.
// Returns null when the data is unreadable, so the caller can avoid overwriting it.
export function parseWorkouts(raw: string | null): Workout[] | null {
  if (raw === null) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isWorkout) : null;
  } catch {
    return null;
  }
}
