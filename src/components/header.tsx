"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  ["/layanan", "Layanan"],
  ["/harga", "Harga"],
  ["/cara-pesan", "Cara Pesan"],
  ["/tentang", "Tentang"],
  ["/faq", "FAQ"],
  ["/kontak", "Kontak"],
] as const;

export function Header({ name }: { name: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-night/90 backdrop-blur-md" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <Link href="/" onClick={close} className="font-display text-xl font-bold uppercase tracking-wide">{name}</Link>
        <nav aria-label="Utama" className="hidden gap-7 lg:flex">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className="py-2 text-[0.95rem] text-mist transition-colors hover:text-cream aria-[current=page]:text-lilac">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/pesan" onClick={close} className="flex min-h-11 items-center rounded-full bg-cream px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-lilac">
            Pesan
          </Link>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu"
            aria-label={open ? "Tutup menu" : "Buka menu"} className="grid size-11 place-items-center rounded-full border border-line lg:hidden">
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Menu" className="wrap absolute inset-x-0 border-b border-line bg-night pb-6 lg:hidden">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={close} aria-current={path === href ? "page" : undefined}
              className="block border-t border-line/60 py-3.5 font-display text-2xl aria-[current=page]:text-lilac">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
