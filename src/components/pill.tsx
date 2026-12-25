import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const tones = {
  grape: "bg-grape text-white shadow-soft hover:bg-ink",
  white: "bg-white text-grape shadow-soft hover:bg-lav",
};

export function PillLink({ href, children, tone = "grape" }: { href: string; children: ReactNode; tone?: keyof typeof tones }) {
  const className = `group inline-flex min-h-13 items-center gap-2.5 rounded-full px-6 font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 ${tones[tone]}`;
  const body = <>{children}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden /></>;
  return href.startsWith("http")
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
    : <Link href={href} className={className}>{body}</Link>;
}

export const outlineButton =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-full border-2 border-lilac bg-white px-6 font-semibold text-grape transition duration-200 hover:-translate-y-0.5 hover:border-grape active:translate-y-0";
