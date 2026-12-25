"use client";

import { login } from "@/app/actions/admin";
import { ActionForm, TextField } from "@/components/form";

export function LoginForm() {
  return (
    <ActionForm action={login} submit="Masuk" pendingLabel="Memeriksa…" className="space-y-5">
      {() => (
        <>
          <TextField label="Email" name="email" type="email" autoComplete="username" required />
          <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
        </>
      )}
    </ActionForm>
  );
}
