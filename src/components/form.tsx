"use client";

import { startTransition, useActionState, useId, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { toast } from "@/components/toast";
import type { ActionState } from "@/lib/action-state";

/** Mengirim lewat transition, sehingga isian tidak dikosongkan saat server menolak. */
export function submitWith(action: (form: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
}

export function Field({ label, error, hint, children }: {
  label: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}) {
  const id = useId();
  const about = error || hint ? `${id}-about` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": about })}
      {about && <p id={about} className={`mt-1.5 text-sm ${error ? "text-rose" : "text-muted"}`}>{error ?? hint}</p>}
    </div>
  );
}

type InputProps = { label: string; name: string; error?: string; hint?: string };
export function TextField({ label, error, hint, ...props }: InputProps & ComponentProps<"input">) {
  return <Field label={label} error={error} hint={hint}>{(a) => <input {...props} {...a} className="field" />}</Field>;
}
export function TextArea({ label, error, hint, ...props }: InputProps & ComponentProps<"textarea">) {
  return <Field label={label} error={error} hint={hint}>{(a) => <textarea rows={4} {...props} {...a} className="field" />}</Field>;
}
export function Select({ label, error, hint, options, ...props }: InputProps & { options: Record<string, string> } & ComponentProps<"select">) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(a) => (
        <select {...props} {...a} className="field">
          {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      )}
    </Field>
  );
}
export function Checkbox({ label, ...props }: { label: ReactNode; name: string } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" {...props} className="size-5 shrink-0 accent-grape" />
      <span>{label}</span>
    </label>
  );
}

export const primaryButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-grape px-6 font-semibold text-white transition-colors hover:bg-ink disabled:opacity-60";

type Action = (prev: ActionState, form: FormData) => Promise<ActionState>;

/** Hasil aksi muncul sebagai toast, yang tetap terlihat walau baris yang dihapus sudah hilang. */
const withToast = (action: Action): Action => async (prev, form) => {
  const result = await action(prev, form);
  if (result) toast(result.message, result.ok);
  return result;
};

/** Form admin: menampilkan proses, pesan hasil, dan error per kolom. */
export function ActionForm({ action, submit, pendingLabel = "Menyimpan…", className, children }: {
  action: Action;
  submit: string;
  pendingLabel?: string;
  className?: string;
  children: (errors: Record<string, string>) => ReactNode;
}) {
  const [state, run, pending] = useActionState(withToast(action), null);
  return (
    <form onSubmit={submitWith(run)} noValidate className={className}>
      {children(state?.errors ?? {})}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className={primaryButton}>{pending ? pendingLabel : submit}</button>
        {state && !state.ok && !pending && <p className="text-rose">{state.message}</p>}
      </div>
    </form>
  );
}

export function DeleteButton({ action, id, label, confirm: question }: { action: Action; id: string; label: string; confirm: string }) {
  const [state, run, pending] = useActionState(withToast(action), null);
  const submit = submitWith(run);
  return (
    <form onSubmit={(e) => (window.confirm(question) ? submit(e) : e.preventDefault())}>
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className="min-h-11 py-2 font-medium text-rose underline decoration-rose/40 underline-offset-4 hover:decoration-rose disabled:opacity-60">
        {pending ? "Menghapus…" : label}
      </button>
      {state && !state.ok && <p role="alert" className="text-sm text-rose">{state.message}</p>}
    </form>
  );
}
