"use client";

import { ClipboardList, LayoutDashboard, MessageSquareQuote, Settings, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Ringkasan", LayoutDashboard],
  ["/admin/pesanan", "Pesanan", ClipboardList],
  ["/admin/layanan", "Layanan & harga", Tags],
  ["/admin/ulasan", "Ulasan", MessageSquareQuote],
  ["/admin/pengaturan", "Pengaturan", Settings],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
      {LINKS.map(([href, label, Icon]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-4 text-muted transition-colors hover:text-ink aria-[current=page]:bg-grape aria-[current=page]:font-semibold aria-[current=page]:text-white">
            <Icon className="size-4.5" aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
