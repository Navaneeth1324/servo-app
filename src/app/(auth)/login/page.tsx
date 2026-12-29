import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { PageTitle } from "@/components/ui";
import { login } from "../actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <PageTitle title="Log in" note="See your orders and what is due." />
      <AuthForm
        action={login}
        button="Log in"
        busy="Logging in…"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="mt-6 text-muted">
        New here?{" "}
        <Link href="/signup" className="inline-block py-2 font-semibold text-brand underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
