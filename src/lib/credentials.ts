export const MIN_PASSWORD_LENGTH = 8;

export type Credentials = { email: string; password: string };

export function readCredentials(form: FormData, isNew: boolean): Credentials | { error: string } {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) return { error: "Enter a valid email." };
  if (typeof password !== "string" || !password) return { error: "Enter your password." };
  // Only for new accounts: telling people their existing password is too short wouldn't help them
  if (isNew && password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.` };
  }
  return { email: email.trim(), password };
}

const MESSAGES: Record<string, string> = {
  // Doesn't say which one is wrong, so nobody can test which emails have an account
  invalid_credentials: "Wrong email or password.",
  email_not_confirmed: "Confirm your email first, using the link we sent you.",
  user_already_exists: "That email already has an account. Sign in instead.",
  email_exists: "That email already has an account. Sign in instead.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  email_address_invalid: "That email address can't be used. Try another one.",
  email_address_not_authorized: "We can't send email to that address yet.",
  over_email_send_rate_limit: "Too many sign ups right now. Try again in an hour.",
  over_request_rate_limit: "Too many tries. Wait a few minutes.",
  signup_disabled: "Sign up is turned off.",
};

export function authErrorMessage(code: string | undefined): string {
  return (code && MESSAGES[code]) || "Something went wrong. Try again.";
}
