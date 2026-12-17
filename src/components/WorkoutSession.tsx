"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { requestSummary } from "@/lib/requestSummary";
import type { DraftExercise } from "@/lib/workouts";

export type SummaryState = { status: "writing" } | { status: "failed" } | { status: "done"; text: string };

type Session = {
  exercises: DraftExercise[];
  setExercises: Dispatch<SetStateAction<DraftExercise[]>>;
  startExercise: (name: string) => void;
  // By workout id, for summaries requested since the page loaded
  summaries: Record<string, SummaryState>;
  writeSummary: (id: string) => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

export const newExercise = (name = ""): DraftExercise => ({
  id: crypto.randomUUID(),
  name,
  sets: [{ reps: "", weight: "" }],
});

// Lives in the layout because Home starts exercises, Log edits them, and History shows the summary
export function WorkoutSession({ children }: { children: ReactNode }) {
  // A fixed first id: random values aren't allowed while Next prerenders the page
  const [exercises, setExercises] = useState<DraftExercise[]>([{ id: "first", name: "", sets: [{ reps: "", weight: "" }] }]);
  const [summaries, setSummaries] = useState<Record<string, SummaryState>>({});

  // Fills the first unnamed exercise, or adds one, so anything already typed is kept
  const startExercise = (name: string) =>
    setExercises((list) => {
      const index = list.findIndex((exercise) => !exercise.name.trim());
      return index === -1 ? [...list, newExercise(name)] : list.map((e, i) => (i === index ? { ...e, name } : e));
    });

  const writeSummary = async (id: string) => {
    const update = (state: SummaryState) => setSummaries((all) => ({ ...all, [id]: state }));
    update({ status: "writing" });
    try {
      update({ status: "done", text: await requestSummary(id) });
    } catch (error) {
      console.warn(error);
      update({ status: "failed" });
    }
  };

  return (
    <SessionContext value={{ exercises, setExercises, startExercise, summaries, writeSummary }}>{children}</SessionContext>
  );
}

export function useWorkoutSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useWorkoutSession must be used inside <WorkoutSession>");
  return session;
}
