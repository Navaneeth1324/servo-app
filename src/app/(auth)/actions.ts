"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { checkLogin, createAccount, createSession, deleteSession } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/shop";

/** `values` puts back what the person typed after an error. Passwords are never sent back. */
export type FormState = { error?: string; values?: Record<string, string> };

async function startSession(userId: number) {
  const { token, expiresAt } = await createSession(getDb(), userId);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript on the page cannot read it
    sameSite: "lax", // other websites cannot use it to submit forms
    secure: process.env.NODE_ENV === "production", // HTTPS only once online
    expires: expiresAt,
    path: "/",
  });
}

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  const values = { email };
  if (!email || !password) return { error: "Enter your email or ID, and your password.", values };
  if (email.length > 254 || password.length > 128) return { error: "Wrong ID or password.", values };

  const result = await checkLogin(getDb(), email, password);
  if ("error" in result) {
    return {
      error: result.error === "too-many" ? "Too many wrong tries. Wait 15 minutes, then try again." : "Wrong ID or password.",
      values,
    };
  }
  await startSession(result.userId);
  redirect("/");
}

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const values = {
    workshop: text(form, "workshop").trim(),
    city: text(form, "city").trim(),
    name: text(form, "name").trim(),
    email: text(form, "email").trim(),
  };
  const password = text(form, "password");

  if (Object.values(values).some((v) => !v)) return { error: "Fill in every box.", values };
  if ([values.workshop, values.city, values.name].some((v) => v.length > 80)) return { error: "Keep names under 80 characters.", values };
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: "Check your email address.", values };
  if (password.length < 10) return { error: "Use at least 10 characters for your password.", values };
  if (password.length > 128) return { error: "Keep your password under 128 characters.", values };

  const userId = await createAccount(getDb(), { ...values, password });
  if (userId === null) return { error: "This email already has an account. Log in instead.", values };
  await startSession(userId);
  redirect("/");
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(getDb(), token);
  jar.delete(SESSION_COOKIE);
  redirect("/login");
}
