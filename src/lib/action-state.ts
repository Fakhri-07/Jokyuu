import type { z } from "zod";

export type ActionState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

export function invalid(error: z.ZodError): NonNullable<ActionState> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return { ok: false, message: "Periksa lagi isian yang ditandai.", errors };
}
