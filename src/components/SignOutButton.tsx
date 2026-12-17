"use client";

import { useTransition } from "react";
import { signOut } from "@/app/authActions";

export function SignOutButton() {
  const [isPending, startSignOut] = useTransition();

  const handleClick = () =>
    startSignOut(async () => {
      try {
        const { error } = await signOut();
        if (error) return alert(error);
        // A full page load, not router.push: it clears drafts and pages kept in memory, so the next
        // person on this device can't see them
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
      } catch (error) {
        console.error(error);
        alert("Couldn't reach the server. Check your connection.");
      }
    });

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="h-11 shrink-0 rounded-full bg-card px-4 text-sm hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime disabled:opacity-60"
    >
      Sign out
    </button>
  );
}
