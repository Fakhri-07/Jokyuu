import { Star } from "lucide-react";
import Link from "next/link";
import { GlassClip, GlassPaper, GlassPen, Scribble, SleepyCat } from "@/components/art";
import { outlineButton, PillLink } from "@/components/pill";
import { Cta, EmptyServices, groupServices, PekanbaruBadge } from "@/components/sections";
import { Steps } from "@/components/steps";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { getServices, getSettings, getTestimonials } from "@/lib/data";
import { priceLabel, rupiah, waLink } from "@/lib/format";
import type { Category, Service } from "@/lib/types";

const HIGHLIGHTS = ["pengetikan-word", "pembuatan-ppt", "tulis-folio-biasa"];

const CARDS: Record<Category, { text: string; span: string; tone?: "light" }> = {
  "tulis-tangan": { text: "Folio biasa atau double folio, ditulis tangan dengan rapi.", span: "md:col-span-5" },
  dokumen: { text: "Pengetikan, formatting, editing, cover, sampai bantuan menyusun makalah.", span: "md:col-span-7" },
  powerpoint: { text: "Dibuat dari materimu, atau slide lama yang dirapikan.", span: "md:col-span-5", tone: "light" },
  rangkuman: { text: "Materi dosen yang panjang jadi poin-poin penting.", span: "md:col-span-4" },
  desain: { text: "Poster dan pengumuman sederhana.", span: "md:col-span-3" },
};

function lowestPrice(items: Service[]) {
  const prices = items.flatMap((s) => s.price_min || []);
  return prices.length > 0 ? `Mulai ${rupiah(Math.min(...prices))}` : "Menyesuaikan";
}

export default async function Home() {
  const [settings, services, testimonials] = await Promise.all([getSettings(), getServices(), getTestimonials()]);
  const groups = groupServices(services);
  const highlights = HIGHLIGHTS.flatMap((slug) => services.find((s) => s.slug === slug) ?? []);

  return (
    <>
      <section className="wrap relative grid items-center gap-y-6 pt-10 md:pt-14 lg:min-h-[41rem] lg:grid-cols-12">
        <GlassPaper className="absolute right-4 top-2 w-32 rotate-[14deg] animate-float opacity-80 sm:right-[14%] sm:w-44 lg:right-[35%] lg:top-4 lg:w-60" />
        <GlassPen className="absolute right-2 top-10 hidden w-14 rotate-[28deg] animate-float [animation-delay:-3s] lg:block" />
        <div className="relative z-10 lg:col-span-8">
          <h1 className="animate-rise font-display text-[clamp(2.6rem,1rem+7.4vw,6.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.03em]">
            <span className="block">Teman saat</span>
            <span className="block sm:pl-[0.7em]">deadline</span>
            <span className="block sm:pl-[0.25em]">menyerang!</span>
          </h1>
          <div className="animate-rise [animation-delay:120ms] sm:pl-8 lg:pl-32">
            <p className="mt-7 max-w-[40ch] text-lg text-mist">
              Mau nugas tapi nggak sempat? Titip pengetikan, tulis tangan, PPT, sampai rangkumanmu di {settings.business_name}.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PillLink href="/pesan">Hitung &amp; pesan</PillLink>
              <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={outlineButton}>
                <WhatsAppIcon /> WhatsApp
              </a>
            </div>
          </div>
        </div>
        <SleepyCat className="relative mx-auto w-full max-w-md animate-rise [animation-delay:240ms] lg:absolute lg:-right-2 lg:bottom-0 lg:w-[45%] lg:max-w-none" />
      </section>

      <section className="wrap mt-24 grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h2 className="title">Praktis, rapi, bersahabat</h2>
          <p className="mt-5 max-w-[52ch] text-lg text-mist">
            {settings.about || "Bantuan tugas untuk mahasiswa dan pelajar di Pekanbaru dan sekitarnya."}
          </p>
          <Link href="/tentang" className="mt-4 inline-block py-2 font-semibold text-lilac underline decoration-line underline-offset-4 hover:decoration-lilac">
            Kenalan dengan kami
          </Link>
        </div>
        {highlights.length > 0 && (
          <dl className="grid gap-6 sm:grid-cols-3 lg:col-span-6">
            {highlights.map((s) => (
              <div key={s.id} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-mist">{s.name}{s.per_unit && `, per ${s.unit}`}</dt>
                <dd className="font-display text-4xl font-medium tabular-nums">{priceLabel(s)}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="wrap mt-28">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <h2 className="title">Yang bisa kami bantu</h2>
          <PillLink href="/harga">Lihat semua harga</PillLink>
        </div>
        {groups.length === 0 ? <EmptyServices settings={settings} /> : (
          <ul className="grid gap-4 md:grid-cols-12">
            {groups.map(({ category, label, items }) => {
              const card = CARDS[category];
              const light = card.tone === "light";
              return (
                <li key={category} className={`reveal ${card.span}`}>
                  <Link href={`/layanan#${category}`}
                    className={`group relative flex h-full min-h-56 flex-col justify-between gap-8 overflow-hidden rounded-3xl border p-6 transition-colors ${light ? "border-cream bg-cream text-ink hover:bg-lilac" : "border-line bg-card hover:border-lilac"}`}>
                    {category === "dokumen" && <GlassPaper className="absolute -right-3 -top-8 w-32 rotate-12 opacity-50 transition-transform duration-500 group-hover:-translate-y-2 sm:w-40" />}
                    {category === "desain" && <GlassClip className="absolute -right-2 -top-10 h-44 md:max-lg:hidden rotate-[24deg] opacity-60 transition-transform duration-500 group-hover:-translate-y-2" />}
                    <div className="relative flex flex-wrap items-center gap-3">
                      <span className={`font-display text-xl font-semibold tabular-nums ${light ? "text-brand" : "text-lilac"}`}>{lowestPrice(items)}</span>
                      {items.some((s) => s.pekanbaru_only) && <PekanbaruBadge />}
                    </div>
                    <div className="relative">
                      <h3 className="text-2xl font-medium">{label}</h3>
                      <p className={`mt-1.5 max-w-[38ch] ${light ? "text-ink/80" : "text-mist"}`}>{card.text}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="wrap mt-28">
        <h2 className="title mb-8">Cara pesannya</h2>
        <Steps />
      </section>

      {testimonials.length > 0 && (
        <section className="wrap mt-28">
          <h2 className="title">Kata mereka</h2>
          <Scribble className="mt-2 h-4 w-40 text-lilac" />
          <ul className="mt-8 gap-4 sm:columns-2 lg:columns-3">
            {testimonials.map((t) => (
              <li key={t.id} className="mb-4 break-inside-avoid rounded-3xl border border-dashed border-line p-6">
                <p className="flex gap-1 text-lilac" aria-label={`${t.rating} dari 5 bintang`} role="img">
                  {Array.from({ length: t.rating }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden />)}
                </p>
                <blockquote className="mt-3 text-lg">{t.content}</blockquote>
                <p className="mt-4 font-semibold">{t.name}{t.role && <span className="font-normal text-mist">, {t.role}</span>}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Cta settings={settings} />
    </>
  );
}
