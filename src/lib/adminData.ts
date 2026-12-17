import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type Person = { id: string; email: string | null; role: string; created_at: string };

// Server only. Read from the database on every visit, so a removed admin loses access right away
export async function loadIsAdmin(): Promise<boolean> {
  await connection();
  const supabase = await createClient();
  const { data: login } = await supabase.auth.getClaims();
  if (!login) return false;
  const { data, error } = await supabase.from("profiles").select("role").eq("id", login.claims.sub).maybeSingle();
  if (error) console.error("Loading the role failed:", error.message);
  return data?.role === "admin";
}

// Sends members Home. RLS is the real protection: a member would only get their own profile here
export async function loadPeople(): Promise<Person[] | null> {
  if (!(await loadIsAdmin())) redirect("/");
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, email, role, created_at").order("created_at");
  if (error) console.error("Loading people failed:", error.message);
  return data;
}
