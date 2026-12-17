import { Suspense } from "react";
import { LoadError, Loading } from "@/components/Feedback";
import { HomeScreen } from "@/components/HomeScreen";
import { LocalImport } from "@/components/LocalImport";
import { loadIsAdmin } from "@/lib/adminData";
import { loadGymData } from "@/lib/gymData";

// The shell is prerendered; the user's workouts stream in inside Suspense
export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const [data, isAdmin] = await Promise.all([loadGymData(), loadIsAdmin()]);
  if (!data) return <LoadError />;
  return (
    <>
      <LocalImport />
      <HomeScreen {...data} isAdmin={isAdmin} />
    </>
  );
}
