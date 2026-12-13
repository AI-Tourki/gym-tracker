"use client";

import { WorkoutForm } from "@/components/WorkoutForm";
import { WorkoutHistory } from "@/components/WorkoutHistory";
import { useWorkouts } from "@/hooks/useWorkouts";

export function GymTracker() {
  const { workouts, saveWorkout, deleteWorkout } = useWorkouts();

  // null = server render / before hydration; skeleton keeps layout steady and avoids a mismatch
  if (workouts === null) {
    return <div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-white shadow-sm" />;
  }

  const handleDelete = (id: string) => {
    try {
      deleteWorkout(id);
    } catch (error) {
      console.error(error);
      alert("Couldn't delete. Your browser storage may be blocked.");
    }
  };

  return (
    <div className="space-y-8">
      <WorkoutForm onSave={saveWorkout} />
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">History</h2>
        <WorkoutHistory workouts={workouts} onDelete={handleDelete} />
      </section>
    </div>
  );
}
