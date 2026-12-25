import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export function Row({ title, meta, children }: { title: ReactNode; meta: ReactNode; children: ReactNode }) {
  return (
    <details className="group border-t border-line/60 first:border-0 open:bg-paper">
      <summary className="flex min-h-16 list-none items-center gap-4 px-5 py-3 hover:bg-lav">
        <span className="min-w-0 flex-1 font-semibold">{title}</span>
        <span className="text-right tabular-nums text-muted">{meta}</span>
        <ChevronDown className="size-5 shrink-0 text-grape transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-4 px-5 pb-6 pt-2">{children}</div>
    </details>
  );
}
