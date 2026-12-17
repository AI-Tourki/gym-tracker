import type { Metadata } from "next";
import { signUp } from "@/app/authActions";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign up · Gym Tracker" };

export default function SignupPage() {
  return (
    <AuthForm
      title="Sign up"
      action={signUp}
      passwordHint="new-password"
      other={{ text: "Already have an account?", label: "Sign in", href: "/login" }}
    />
  );
}
