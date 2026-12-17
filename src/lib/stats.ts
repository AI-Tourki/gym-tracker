import { exerciseKey, type PhotoMap } from "./photos";
import type { Exercise, Workout } from "./workouts";

export type Totals = { sets: number; volume: number };
export type WeekTotals = Totals & { workouts: number };

// volume is reps × kg, so bodyweight sets add 0
export function exerciseTotals(exercises: Exercise[]): Totals {
  const sets = exercises.flatMap((exercise) => exercise.sets);
  return { sets: sets.length, volume: sets.reduce((sum, { reps, weight }) => sum + reps * weight, 0) };
}

// Dates are "YYYY-MM-DD": do the math in UTC so daylight saving can't shift a day
function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

// Weeks start on Sunday
export function weekTotals(workouts: Workout[], today: string): { current: WeekTotals; previous: WeekTotals } {
  const start = addDays(today, -new Date(`${today}T00:00:00Z`).getUTCDay());
  const between = (from: string, to: string): WeekTotals => {
    const inWeek = workouts.filter(({ date }) => date >= from && date < to);
    return { workouts: inWeek.length, ...exerciseTotals(inWeek.flatMap((workout) => workout.exercises)) };
  };
  return { current: between(start, addDays(start, 7)), previous: between(addDays(start, -7), start) };
}

// Bar length in percent: last week's number is the target
export function progress(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.min(100, Math.round((current / previous) * 100));
}

// Each exercise once, most recently logged first, then exercises that only have a photo
export function listExercises(workouts: Workout[], photos: PhotoMap): { key: string; name: string; photoUrl?: string }[] {
  const names = new Map<string, string>();
  for (const { name } of workouts.flatMap((workout) => workout.exercises)) {
    if (!names.has(exerciseKey(name))) names.set(exerciseKey(name), name);
  }
  for (const key of photos.keys()) if (!names.has(key)) names.set(key, key);
  return [...names].map(([key, name]) => ({ key, name, photoUrl: photos.get(key) }));
}
