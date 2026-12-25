import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const tones = {
  light: "bg-cream text-ink group-hover:bg-lilac",
  dark: "bg-ink text-cream group-hover:bg-brand",
};

/** Tombol pil dengan lingkaran panah terpisah. */
export function PillLink({ href, children, tone = "light" }: { href: string; children: ReactNode; tone?: keyof typeof tones }) {
  const external = href.startsWith("http");
  const body = (
    <>
      <span className={`flex min-h-12 items-center rounded-full px-6 font-semibold transition-colors ${tones[tone]}`}>{children}</span>
      <span className={`grid size-12 shrink-0 place-items-center rounded-full transition ${tones[tone]} group-hover:translate-x-1`}>
        <ArrowRight className="size-5" aria-hidden />
      </span>
    </>
  );
  const className = "group inline-flex rounded-full";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
  ) : (
    <Link href={href} className={className}>{body}</Link>
  );
}

export const outlineButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line px-6 font-semibold transition-colors hover:border-lilac hover:bg-card";
