import { useSyncExternalStore } from "react";
import { addWorkout, parseWorkouts, removeWorkout, type Workout } from "@/lib/workouts";

const STORAGE_KEY = "gym-tracker:workouts";
const listeners = new Set<() => void>();
// useSyncExternalStore needs the same array back until data changes, so cache the parsed value
let cache: Workout[] | undefined;

function read(): Workout[] {
  if (cache === undefined) {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = parseWorkouts(raw);
    if (parsed === null && raw !== null) {
      // Keep unreadable data instead of letting the next save overwrite it
      try {
        localStorage.setItem(`${STORAGE_KEY}:corrupt-backup`, raw);
      } catch (error) {
        console.error("Could not back up unreadable workout data", error);
      }
    }
    cache = parsed ?? [];
  }
  return cache;
}

// Throws if the browser refuses the write (storage full or blocked); callers show the error
function write(next: Workout[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  cache = next;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  // Another tab changed the data: drop the cache and re-read
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = undefined;
      notify();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

// The server has no localStorage: null means "not loaded yet", so server and first client render match
const getServerSnapshot = () => null;

export function useWorkouts() {
  const workouts = useSyncExternalStore(subscribe, read, getServerSnapshot);
  return {
    workouts,
    saveWorkout: (workout: Workout) => write(addWorkout(read(), workout)),
    deleteWorkout: (id: string) => write(removeWorkout(read(), id)),
  };
}
