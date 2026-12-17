import type { Metadata } from "next";
import { signIn } from "@/app/authActions";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in · Gym Tracker" };

export default function LoginPage() {
  return (
    <AuthForm
      title="Sign in"
      action={signIn}
      passwordHint="current-password"
      other={{ text: "New here?", label: "Create an account", href: "/signup" }}
    />
  );
}
