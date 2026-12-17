import { describe, expect, it } from "vitest";
import { authErrorMessage, readCredentials } from "./credentials";

const form = (email: string, password: string) => {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
};

describe("readCredentials", () => {
  it("should trim the email but not the password when both are valid", () => {
    expect(readCredentials(form(" me@example.com ", " pass word "), true)).toEqual({
      email: "me@example.com",
      password: " pass word ",
    });
  });

  it("should reject the form when the email is missing or malformed", () => {
    expect(readCredentials(new FormData(), false)).toEqual({ error: "Enter a valid email." });
    expect(readCredentials(form("me@example", "longenough"), false)).toEqual({ error: "Enter a valid email." });
  });

  it("should require a longer password only when the account is new", () => {
    expect(readCredentials(form("me@example.com", "short"), true)).toHaveProperty("error");
    expect(readCredentials(form("me@example.com", "short"), false)).toHaveProperty("password", "short");
  });
});

describe("authErrorMessage", () => {
  it("should fall back to a general message when the code is unknown", () => {
    expect(authErrorMessage("invalid_credentials")).toBe("Wrong email or password.");
    expect(authErrorMessage("new_code")).toBe("Something went wrong. Try again.");
    expect(authErrorMessage(undefined)).toBe("Something went wrong. Try again.");
  });
});
