"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HistoryIcon, HomeIcon, PlusIcon } from "@/components/icons";

const LINKS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/log", label: "Log", Icon: PlusIcon },
  { href: "/history", label: "History", Icon: HistoryIcon },
];

export function BottomNav() {
  const pathname = usePathname();
  // Nothing to navigate to before signing in
  if (pathname === "/login" || pathname === "/signup") return null;
  // Workout details belong to History
  const active = pathname.startsWith("/workouts/") ? "/history" : pathname;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 mx-auto flex w-fit gap-1 rounded-full border border-line bg-raised/85 p-2 backdrop-blur-md"
    >
      {LINKS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "page" : undefined}
          className={`flex h-14 w-20 flex-col items-center justify-center gap-0.5 rounded-full text-xs focus-visible:outline-2 focus-visible:outline-lime ${
            active === href ? "text-lime" : "text-muted hover:text-white"
          }`}
        >
          <Icon />
          {label}
        </Link>
      ))}
    </nav>
  );
}
