import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, Loading } from "@/components/Feedback";
import { WorkoutHistory } from "@/components/WorkoutHistory";
import { loadGymData } from "@/lib/gymData";

export const metadata: Metadata = { title: "History · Gym Tracker" };

export default function HistoryPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-medium">History</h1>
      <Suspense fallback={<Loading />}>
        <History />
      </Suspense>
    </>
  );
}

async function History() {
  const data = await loadGymData();
  return data ? <WorkoutHistory {...data} /> : <LoadError />;
}
