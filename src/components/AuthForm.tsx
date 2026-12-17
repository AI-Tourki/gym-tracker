"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/authActions";
import { DumbbellIcon } from "@/components/icons";
import { MIN_PASSWORD_LENGTH } from "@/lib/credentials";

type Props = {
  title: string;
  action: (previous: AuthState, form: FormData) => Promise<AuthState>;
  // Tells password managers whether to fill in a saved password or suggest a new one
  passwordHint: "current-password" | "new-password";
  other: { text: string; label: string; href: string };
};

const input = "mt-2 h-14 w-full rounded-2xl bg-raised px-4 text-base focus:outline-2 focus:outline-lime";

export function AuthForm({ title, action, passwordHint, other }: Props) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <div className="mx-auto max-w-sm pt-8">
      <DumbbellIcon className="h-12 w-12 text-lime" />
      <p className="mt-4 text-muted">Gym Tracker</p>
      <h1 className="text-3xl font-medium">{title}</h1>

      <form action={formAction} className="mt-8 space-y-4">
        <label className="block">
          Email
          <input
            className={input}
            type="email"
            name="email"
            autoComplete="email"
            required
            // key: shows the email sent back after an error, because React clears the form
            key={state.email}
            defaultValue={state.email}
          />
        </label>
        <label className="block">
          Password
          <input className={input} type="password" name="password" autoComplete={passwordHint} required />
          {passwordHint === "new-password" && (
            <span className="mt-2 block text-sm text-muted">At least {MIN_PASSWORD_LENGTH} characters</span>
          )}
        </label>

        {state.error && (
          <p role="alert" className="text-red-400">
            {state.error}
          </p>
        )}
        {state.message && (
          <p role="status" className="rounded-2xl bg-card p-4">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="h-16 w-full rounded-full bg-lime text-xl font-semibold text-black hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-60"
        >
          {isPending ? "One moment…" : title}
        </button>
      </form>

      <p className="mt-4 flex items-center justify-center gap-2 text-muted">
        {other.text}
        <Link href={other.href} className="flex h-11 items-center text-lime focus-visible:outline-2 focus-visible:outline-lime">
          {other.label}
        </Link>
      </p>
    </div>
  );
}
