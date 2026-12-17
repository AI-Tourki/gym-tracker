import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, Loading } from "@/components/Feedback";
import { WorkoutForm } from "@/components/WorkoutForm";
import { loadGymData } from "@/lib/gymData";

export const metadata: Metadata = { title: "Log workout · Gym Tracker" };

export default function LogPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-3xl font-medium">Log workout</h1>
      <Suspense fallback={<Loading />}>
        <Log />
      </Suspense>
    </div>
  );
}

async function Log() {
  const data = await loadGymData();
  return data ? <WorkoutForm photos={data.photos} /> : <LoadError />;
}
