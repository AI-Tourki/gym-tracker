"use client";

import { useEffect, useRef } from "react";
import { importLocalWorkouts } from "@/app/actions";

// Key used by the old localStorage-only version of the app
const LOCAL_KEY = "gym-tracker:workouts";

// Uploads old local workouts once after sign-in; renders nothing
export function LocalImport() {
  const started = useRef(false);

  useEffect(() => {
    // Strict Mode runs effects twice in dev; the upsert is safe to repeat, but skip the extra call
    if (started.current) return;
    started.current = true;

    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw === null) return;

    importLocalWorkouts(raw)
      .then((result) => {
        // Only clear local data once the server confirms it has it
        if (result.error) console.error("Local import failed, keeping local data:", result.error);
        else localStorage.removeItem(LOCAL_KEY);
      })
      .catch((error: unknown) => console.error("Local import failed, keeping local data:", error));
  }, []);

  return null;
}
