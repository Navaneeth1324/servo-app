"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/(auth)/actions";

type Field = { name: string; label: string; type?: string; autoComplete: string; hint?: string };

export function AuthForm({
  action,
  fields,
  button,
  busy,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: Field[];
  button: string;
  busy: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-1 block font-semibold">
            {f.label}
          </label>
          <input
            id={f.name}
            name={f.name}
            type={f.type ?? "text"}
            autoComplete={f.autoComplete}
            defaultValue={state.values?.[f.name]}
            aria-describedby={f.hint ? `${f.name}-hint` : undefined}
            required
            className="h-12 w-full rounded-lg border border-muted/50 bg-surface px-3 text-base"
          />
          {f.hint && (
            <p id={`${f.name}-hint`} className="mt-1 text-sm text-muted">
              {f.hint}
            </p>
          )}
        </div>
      ))}
      <p role="alert" className="font-semibold text-late empty:hidden">
        {state.error}
      </p>
      <button
        disabled={pending}
        className="h-12 w-full rounded-lg bg-brand font-bold text-white hover:bg-ink disabled:opacity-60"
      >
        {pending ? busy : button}
      </button>
    </form>
  );
}
