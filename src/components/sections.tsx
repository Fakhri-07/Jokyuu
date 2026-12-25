import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { GlassClip, Scribble } from "@/components/art";
import { outlineButton, PillLink } from "@/components/pill";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { priceLabel, waLink } from "@/lib/format";
import { CATEGORIES, type Category, type Service, type Settings } from "@/lib/types";

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="wrap pb-12 pt-12 md:pb-16 md:pt-20">
      <h1 className="font-display text-[clamp(2.5rem,1.6rem+4.4vw,5rem)] font-medium uppercase leading-[0.95] tracking-tight">{title}</h1>
      <p className="mt-5 max-w-[56ch] text-lg text-mist">{children}</p>
    </div>
  );
}

export function PekanbaruBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-sm font-semibold text-ink">
      <MapPin className="size-4" aria-hidden /> Khusus Pekanbaru
    </span>
  );
}

export function groupServices(services: Service[]) {
  return (Object.keys(CATEGORIES) as Category[])
    .map((category) => ({ category, label: CATEGORIES[category], items: services.filter((s) => s.category === category) }))
    .filter((g) => g.items.length > 0);
}

export function PriceRow({ service: s }: { service: Service }) {
  return (
    <li className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-line/60 py-4 first:border-0">
      <span className="font-medium">{s.name}</span>
      <span className="text-right font-display text-lg font-semibold tabular-nums text-lilac">
        {priceLabel(s)}
        {s.per_unit && <span className="font-sans text-sm font-normal text-mist"> /{s.unit}</span>}
      </span>
      {s.note && <span className="col-span-2 text-sm text-mist">{s.note}</span>}
    </li>
  );
}

export function EmptyServices({ settings }: { settings: Settings }) {
  return (
    <div className="rounded-3xl border border-dashed border-line p-8 md:p-12">
      <p className="font-display text-2xl">Daftar layanan belum bisa ditampilkan</p>
      <p className="mt-2 max-w-[50ch] text-mist">Tanya layanan dan harganya langsung lewat WhatsApp, ya.</p>
      <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={`mt-6 ${outlineButton}`}>
        <WhatsAppIcon /> Tanya lewat WhatsApp
      </a>
    </div>
  );
}

export function Cta({ settings }: { settings: Settings }) {
  return (
    <section className="wrap relative mt-28 text-center">
      <GlassClip className="absolute left-1/2 top-1/2 h-64 -translate-x-1/2 -translate-y-[70%] rotate-[62deg] opacity-60" />
      <div className="relative">
        <h2 className="font-display text-[clamp(2.3rem,1.4rem+4vw,4.5rem)] font-medium uppercase leading-[0.95] tracking-tight">
          Tugas beres,<br />pikiran lega
        </h2>
        <Scribble className="mx-auto mt-3 h-4 w-52 text-lilac" />
        <p className="mx-auto mt-5 max-w-[46ch] text-mist">
          Isi form untuk melihat estimasi biayanya, atau konsultasi dulu sebelum pesan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PillLink href="/pesan">Pesan sekarang</PillLink>
          <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={outlineButton}>
            <WhatsAppIcon /> Konsultasi
          </a>
        </div>
      </div>
    </section>
  );
}
