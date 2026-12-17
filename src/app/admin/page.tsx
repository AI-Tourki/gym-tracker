import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BackHeader } from "@/components/BackHeader";
import { LoadError, Loading } from "@/components/Feedback";
import { loadPeople } from "@/lib/adminData";

export const metadata: Metadata = { title: "Admin · Gym Tracker" };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <BackHeader href="/" label="Back to home" title="People" />
      <Suspense fallback={<Loading />}>
        <People />
      </Suspense>
    </div>
  );
}

async function People() {
  const people = await loadPeople();
  if (!people) return <LoadError />;
  return (
    <ul className="space-y-3">
      {people.map(({ id, email, role }) => (
        <li key={id}>
          <Link
            href={`/admin/${id}`}
            className="flex min-h-16 items-center justify-between gap-4 rounded-3xl bg-card p-5 hover:bg-raised focus-visible:outline-2 focus-visible:outline-lime"
          >
            <span className="min-w-0 break-words">{email ?? "No email"}</span>
            <span className={`shrink-0 text-sm ${role === "admin" ? "text-lime" : "text-muted"}`}>
              {role === "admin" ? "Admin" : "Member"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
