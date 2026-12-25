import { Plus } from "lucide-react";
import type { FAQ } from "@/lib/content";

export function FaqList({ items }: { items: typeof FAQ }) {
  return (
    <div className="space-y-3">
      {items.map(({ q, a }) => (
        <details key={q} className="group rounded-3xl bg-white shadow-soft">
          <summary className="flex list-none items-center justify-between gap-5 rounded-3xl px-6 py-4 font-display text-lg font-extrabold hover:text-grape">
            {q}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lav text-grape transition-transform duration-300 group-open:rotate-45"><Plus className="size-5" aria-hidden /></span>
          </summary>
          <p className="max-w-[62ch] px-6 pb-5 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
