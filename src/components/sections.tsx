import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { Heart, Star } from "@/components/deco";
import { EmptyState } from "@/components/empty-state";
import { Mascot, type Expression } from "@/components/mascot";
import { outlineButton, PillLink } from "@/components/pill";
import { Reveal } from "@/components/reveal";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { WA_MESSAGES } from "@/lib/content";
import { priceLabel, waLink } from "@/lib/format";
import { CATEGORIES, type Category, type Service, type Settings } from "@/lib/types";

export function PageIntro({ title, children, expression, message }: { title: string; children: ReactNode; expression?: Expression; message?: string | boolean }) {
  return (
    <div className="mb-12 bg-lav">
      <div className="wrap flex flex-col gap-8 py-12 md:min-h-72 md:flex-row md:items-center md:justify-between md:py-10">
        <div>
          <h1 className="text-[clamp(2.2rem,1.6rem+2.8vw,3.75rem)] leading-[1.08] tracking-tight">{title}</h1>
          <div className="mt-4 max-w-[52ch] text-lg text-muted">{children}</div>
        </div>
        {expression && <Mascot expression={expression} message={message} size="sm" side="left" preload className="mx-auto shrink-0 md:mx-0 md:mr-8" />}
      </div>
    </div>
  );
}

export function PekanbaruBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-sm font-semibold text-[#8f2c54]">
      <MapPin className="size-4" aria-hidden /> Khusus Pekanbaru
    </span>
  );
}

export function groupServices(services: Service[]) {
  return (Object.keys(CATEGORIES) as Category[])
    .map((category) => ({ category, label: CATEGORIES[category], items: services.filter((s) => s.category === category) }))
    .filter((g) => g.items.length > 0);
}

/** Membuka chat WhatsApp dengan pesan yang sudah terisi. */
export function WhatsAppOrder({ phone, message, about, className = "" }: { phone: string; message: string; about: string; className?: string }) {
  return (
    <a href={waLink(phone, message)} target="_blank" rel="noopener noreferrer" aria-label={`Pesan via WhatsApp: ${about}`}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-grape px-5 font-semibold text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:bg-ink active:translate-y-0 ${className}`}>
      <WhatsAppIcon /> Pesan via WhatsApp
    </a>
  );
}

export function PriceRow({ service: s }: { service: Service }) {
  return (
    <li className="border-t-2 border-dotted border-line py-3 first:border-0">
      <span className="flex items-baseline justify-between gap-5">
        <span>{s.name}</span>
        <span className={`text-right font-display font-extrabold tabular-nums text-grape ${s.price_type === "custom" ? "text-balance" : "shrink-0"}`}>
          {priceLabel(s)}{s.per_unit && <span className="font-sans text-sm font-normal text-muted"> /{s.unit}</span>}
        </span>
      </span>
      {s.note && <span className="block text-sm text-muted">{s.note}</span>}
    </li>
  );
}

export function PriceGroups({ services, phone }: { services: Service[]; phone: string }) {
  return (
    <div className="gap-5 lg:columns-2">
      {groupServices(services).map(({ category, label, items }) => (
        <section key={category} className="surface mb-5 break-inside-avoid p-6 md:p-7">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl">{label}</h3>
            {items.some((s) => s.pekanbaru_only) && <PekanbaruBadge />}
          </div>
          <ul>{items.map((s) => <PriceRow key={s.id} service={s} />)}</ul>
          <WhatsAppOrder phone={phone} message={WA_MESSAGES[category]} about={label} className="mt-4 w-full" />
        </section>
      ))}
    </div>
  );
}

export function EmptyServices({ settings }: { settings: Settings }) {
  return (
    <EmptyState title="Daftar layanan belum bisa ditampilkan">
      <p>Tanya layanan dan harganya langsung lewat WhatsApp, ya.</p>
      <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={`mt-5 ${outlineButton}`}><WhatsAppIcon /> Tanya lewat WhatsApp</a>
    </EmptyState>
  );
}

export function Cta({ settings }: { settings: Settings }) {
  return (
    <section className="wrap mt-24">
      <Reveal className="relative grid items-center gap-x-8 overflow-hidden rounded-[2.25rem] bg-soft px-6 pt-10 sm:px-10 lg:grid-cols-[1.15fr_1fr] lg:px-14 lg:py-8">
        <Star className="absolute left-[46%] top-8 hidden w-7 animate-twinkle text-star lg:block" />
        <Heart className="absolute bottom-10 left-[52%] hidden w-6 -rotate-12 text-pink lg:block" />
        <div className="relative">
          <h2 className="title">Tugas beres, pikiran lega</h2>
          <p className="mt-3 max-w-[42ch] text-lg">Kirim pesananmu sekarang, atau konsultasi dulu lewat WhatsApp.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <PillLink href="/pesan">Pesan Sekarang</PillLink>
            <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={outlineButton}><WhatsAppIcon /> Konsultasi</a>
          </div>
        </div>
        <Mascot expression="cheering" message size="lg" float className="mx-auto mt-8 lg:mt-0" />
      </Reveal>
    </section>
  );
}
