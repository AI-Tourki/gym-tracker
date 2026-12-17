import type { Metadata } from "next";
import { Suspense } from "react";
import { BackHeader } from "@/components/BackHeader";
import { LoadError, Loading } from "@/components/Feedback";
import { WorkoutDetails } from "@/components/WorkoutDetails";
import { loadGymData } from "@/lib/gymData";

export const metadata: Metadata = { title: "Workout · Gym Tracker" };

export default function WorkoutPage({ params }: PageProps<"/workouts/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <BackHeader href="/history" label="Back to history" title="Workout" />
      <Suspense fallback={<Loading />}>
        {params.then(({ id }) => (
          <Details id={id} />
        ))}
      </Suspense>
    </div>
  );
}

async function Details({ id }: { id: string }) {
  const data = await loadGymData();
  if (!data) return <LoadError />;
  const workout = data.workouts.find((w) => w.id === id);
  if (!workout) return <p className="rounded-3xl bg-card p-6 text-muted">This workout doesn&apos;t exist anymore.</p>;
  return <WorkoutDetails workout={workout} photos={data.photos} />;
}
