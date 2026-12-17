import type { WorkoutSet } from "./workouts";

// Parse as a local date: new Date("2026-12-13") would be UTC midnight and can show the day before
export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, options);

// "en-CA" formats as YYYY-MM-DD in the user's own time zone (toISOString would use UTC)
export const today = () => new Date().toLocaleDateString("en-CA");

export const formatSet = ({ reps, weight }: WorkoutSet) => (weight === 0 ? `${reps}` : `${reps}×${weight}kg`);

export const formatVolume = (volume: number) => `${Math.round(volume).toLocaleString()} kg`;
