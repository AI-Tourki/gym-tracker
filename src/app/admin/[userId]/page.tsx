import type { Metadata } from "next";
import { Suspense } from "react";
import { BackHeader } from "@/components/BackHeader";
import { LoadError, Loading } from "@/components/Feedback";
import { WorkoutHistory } from "@/components/WorkoutHistory";
import { loadPeople } from "@/lib/adminData";
import { loadWorkouts } from "@/lib/gymData";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin · Gym Tracker" };

export default function PersonPage({ params }: PageProps<"/admin/[userId]">) {
  return (
    <>
      <BackHeader href="/admin" label="Back to people" title="Workouts" />
      <Suspense fallback={<Loading />}>
        {params.then(({ userId }) => (
          <PersonWorkouts userId={userId} />
        ))}
      </Suspense>
    </>
  );
}

async function PersonWorkouts({ userId }: { userId: string }) {
  const people = await loadPeople();
  if (!people) return <LoadError />;
  const person = people.find(({ id }) => id === userId);
  if (!person) return <p className="rounded-3xl bg-card p-6 text-muted">This person doesn&apos;t exist anymore.</p>;

  const workouts = await loadWorkouts(await createClient(), person.id);
  if (!workouts) return <LoadError />;
  return (
    <>
      <p className="mb-6 break-words text-center text-muted">{person.email}</p>
      {/* Exercise photos stay private to their owner, so there are none to show */}
      <WorkoutHistory workouts={workouts} photos={new Map()} readOnly />
    </>
  );
}
