import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { PageTitle } from "@/components/ui";
import { signup } from "../actions";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <>
      <PageTitle title="Create an account" note="Set up your workshop on Servo." />
      <AuthForm
        action={signup}
        button="Create account"
        busy="Creating…"
        fields={[
          { name: "workshop", label: "Workshop name", autoComplete: "organization" },
          { name: "city", label: "City", autoComplete: "address-level2" },
          { name: "name", label: "Your name", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
        ]}
      />
      <p className="mt-6 text-muted">
        Already have an account?{" "}
        <Link href="/login" className="inline-block py-2 font-semibold text-brand underline">
          Log in
        </Link>
      </p>
    </>
  );
}
