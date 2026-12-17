import { Suspense } from "react";
import { LoadError, Loading } from "@/components/Feedback";
import { HomeScreen } from "@/components/HomeScreen";
import { LocalImport } from "@/components/LocalImport";
import { loadGymData } from "@/lib/gymData";

// The shell is prerendered; the shared workout log streams in inside Suspense
export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const data = await loadGymData();
  if (!data) return <LoadError />;
  return (
    <>
      <LocalImport />
      <HomeScreen {...data} />
    </>
  );
}
