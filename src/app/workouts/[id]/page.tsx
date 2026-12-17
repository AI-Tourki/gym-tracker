import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadError, Loading } from "@/components/Feedback";
import { BackIcon } from "@/components/icons";
import { WorkoutDetails } from "@/components/WorkoutDetails";
import { loadGymData } from "@/lib/gymData";

export const metadata: Metadata = { title: "Workout · Gym Tracker" };

export default function WorkoutPage({ params }: PageProps<"/workouts/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 grid grid-cols-[3rem_1fr_3rem] items-center">
        <Link
          href="/history"
          aria-label="Back to history"
          className="-ml-3 flex h-12 w-12 items-center justify-center rounded-full hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
        >
          <BackIcon />
        </Link>
        <h1 className="text-center text-xl font-medium">Workout</h1>
      </div>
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
