import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";
import { WorkoutSession } from "@/components/WorkoutSession";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gym Tracker",
  description: "Log your workouts and get a short AI summary of each session.",
};

// "cover" lets the dark page reach under the iPhone's home bar; BottomNav adds the safe-area space back
export const viewport: Viewport = { themeColor: "#0b0b0c", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full bg-page text-white">
        <WorkoutSession>
          <main className="mx-auto w-full max-w-5xl px-4 pb-36 pt-8 md:px-8">{children}</main>
        </WorkoutSession>
        {/* The current path is unknown while /workouts/[id] is prerendered */}
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
