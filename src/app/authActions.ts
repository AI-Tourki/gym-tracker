"use server";

import { redirect } from "next/navigation";
import { authErrorMessage, readCredentials } from "@/lib/credentials";
import { createClient } from "@/lib/supabase/server";

// email is sent back so the field keeps its text after an error
export type AuthState = { error?: string; message?: string; email?: string };

const typedEmail = (form: FormData) => String(form.get("email") ?? "");

export async function signIn(_previous: AuthState, form: FormData): Promise<AuthState> {
  const credentials = readCredentials(form, false);
  if ("error" in credentials) return { ...credentials, email: typedEmail(form) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials);
  if (error) {
    console.warn("Sign in failed:", error.code);
    return { error: authErrorMessage(error.code), email: credentials.email };
  }
  redirect("/");
}

export async function signUp(_previous: AuthState, form: FormData): Promise<AuthState> {
  const credentials = readCredentials(form, true);
  if ("error" in credentials) return { ...credentials, email: typedEmail(form) };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(credentials);
  if (error) {
    console.warn("Sign up failed:", error.code);
    return { error: authErrorMessage(error.code), email: credentials.email };
  }
  // No session means "Confirm email" is on in Supabase
  if (!data.session) return { message: "Check your email for a link to confirm your account, then sign in." };
  redirect("/");
}

// Only this device: other phones stay signed in
export async function signOut(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (!error) return {};
  console.error("Sign out failed:", error.message);
  return { error: "Couldn't sign out. Try again." };
}
