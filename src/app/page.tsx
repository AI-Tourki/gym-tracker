import { GymTracker } from "@/components/GymTracker";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Gym Tracker</h1>
      <GymTracker />
    </main>
  );
}
