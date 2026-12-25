import { ArrowRight, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Glass } from "@/components/glass";
import { PillLink } from "@/components/pill";
import { Cta, EmptyServices, groupServices, PekanbaruBadge } from "@/components/sections";
import { getServices, getSettings, getTestimonials } from "@/lib/data";
import { priceLabel, rupiah } from "@/lib/format";
import type { Category, Service } from "@/lib/types";

const HIGHLIGHTS = ["pengetikan-word", "pembuatan-ppt", "tulis-folio-biasa"];

const CARDS: Record<Category, { text: string; span: string; light?: boolean }> = {
  "tulis-tangan": { text: "Folio biasa atau double folio, ditulis tangan dengan rapi.", span: "lg:col-span-5" },
  dokumen: { text: "Pengetikan, formatting, editing, cover, sampai bantuan menyusun makalah.", span: "lg:col-span-7" },
  powerpoint: { text: "Dibuat dari materimu, atau slide lama yang dirapikan.", span: "lg:col-span-4", light: true },
  rangkuman: { text: "Materi dosen yang panjang jadi poin penting.", span: "lg:col-span-3" },
  desain: { text: "Poster dan pengumuman sederhana.", span: "lg:col-span-3" },
};

const PHOTOS = [
  ["/harga", "/harga.webp", "Daftar harga"],
  ["/cara-pesan", "/cara-pesan.webp", "Cara pesan"],
] as const;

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
      {/* Maskot nanti ditempatkan di sisi kanan bagian ini, di dalam atau di depan cincin kaca. */}
      <section className="wrap relative pb-6 pt-14 md:pt-20">
        <Glass shape="besar" preload sizes="(min-width: 1100px) 480px, (min-width: 640px) 44vw, 62vw"
          className="absolute -right-10 -top-6 w-[62vw] max-w-[30rem] animate-float opacity-70 sm:right-[4%] sm:w-[44vw] sm:opacity-100 lg:right-[9%]" />
        <h1 className="relative animate-rise font-display text-[clamp(2.7rem,0.7rem+8.6vw,7rem)] font-normal uppercase leading-[0.92] tracking-[-0.045em] lg:pl-[7%]">
          <span className="block">Teman saat</span>
          <span className="block sm:pl-[0.8em]">deadline</span>
          <span className="block sm:pl-[0.35em]">menyerang!</span>
        </h1>
        <div className="relative mt-8 animate-rise [animation-delay:120ms] sm:text-center">
          <p className="max-w-[38ch] text-lg sm:mx-auto">
            Titip pengetikan, tulis tangan, PPT, sampai rangkumanmu di {settings.business_name}.
          </p>
          <div className="mt-6"><PillLink href="/pesan">Hitung &amp; pesan</PillLink></div>
        </div>
      </section>

      <section className="wrap relative mt-20 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="title">Tentang kami</h2>
          <p className="mt-4 max-w-[52ch] text-mist">
            {settings.about || "Bantuan tugas untuk mahasiswa dan pelajar di Pekanbaru dan sekitarnya."}
          </p>
          <Link href="/tentang" className="group mt-4 inline-flex min-h-11 items-center gap-3">
            Selengkapnya
            <span className="grid size-8 place-items-center rounded-full bg-cream text-ink transition group-hover:translate-x-1 group-hover:bg-lilac"><ArrowRight className="size-4" aria-hidden /></span>
          </Link>
        </div>
        {highlights.length > 0 && (
          <div className="relative lg:col-span-6 lg:col-start-7">
            <dl className="relative z-10 grid gap-6 sm:grid-cols-3">
              {highlights.map((s) => (
                <div key={s.id} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-mist">{s.name}{s.per_unit && `, per ${s.unit}`}</dt>
                  <dd className="font-display text-[2rem] tabular-nums tracking-tight">{priceLabel(s)}</dd>
                </div>
              ))}
            </dl>
            <Glass shape="kecil" sizes="112px" className="absolute left-[16%] top-full hidden w-28 lg:block" />
            <Glass shape="sedang" sizes="224px" className="absolute -right-12 top-[70%] hidden w-56 animate-float [animation-delay:-3s] lg:block" />
          </div>
        )}
      </section>

      <section className="wrap mt-24">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-6 lg:pr-[22%]">
          <div>
            <h2 className="title">Layanan kami</h2>
            <p className="mt-3 max-w-[44ch] text-mist">Dari tulis tangan sampai desain. Beberapa layanan bisa digabung dalam satu pesanan.</p>
          </div>
          <PillLink href="/pesan">Pesan sekarang</PillLink>
        </div>
        {groups.length === 0 ? <EmptyServices settings={settings} /> : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {groups.map(({ category, label, items }, i) => {
              const { text, span, light } = CARDS[category];
              return (
                <li key={category} className={`reveal ${span}`}>
                  <Link href={`/layanan#${category}`}
                    className={`flex h-full min-h-52 flex-col rounded-3xl border p-6 transition-colors ${light ? "border-cream bg-cream text-ink hover:border-lilac hover:bg-lilac" : "border-cream/70 hover:border-lilac hover:bg-card"}`}>
                    <span className="flex items-center justify-between gap-3">
                      <span className={`grid size-9 place-items-center rounded-full text-sm ${light ? "bg-ink text-cream" : "bg-cream text-ink"}`} aria-hidden>0{i + 1}</span>
                      {items.some((s) => s.pekanbaru_only) && <PekanbaruBadge />}
                    </span>
                    <h3 className="mt-3 text-2xl font-normal tracking-tight">{label}</h3>
                    <p className={`mt-1 max-w-[40ch] ${light ? "text-ink/80" : "text-mist"}`}>{text}</p>
                    <p className="mt-auto pt-4">{lowestPrice(items)}</p>
                  </Link>
                </li>
              );
            })}
            <li aria-hidden className="reveal grid min-h-52 place-items-center overflow-hidden rounded-3xl border border-cream/70 lg:col-span-2">
              <Glass shape="kapsul" sizes="190px" className="w-44 max-w-none" />
            </li>
          </ul>
        )}
      </section>

      <section className="wrap mt-24">
        <h2 className="title mb-6">Sebelum pesan</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {PHOTOS.map(([href, src, label]) => (
            <Link key={href} href={href} className="reveal group relative block aspect-[2/1] overflow-hidden rounded-3xl border border-cream/70">
              <Image src={src} alt="" fill sizes="(min-width: 768px) 540px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-black/80 to-transparent p-5 pt-14 text-2xl tracking-tight sm:text-3xl">
                {label}
                <span className="grid size-11 place-items-center rounded-full bg-cream text-ink transition-colors group-hover:bg-lilac"><ArrowRight className="size-5" aria-hidden /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="wrap mt-28">
          <h2 className="title">Kata mereka</h2>
          <ul className="mt-8 gap-4 sm:columns-2 lg:columns-3">
            {testimonials.map((t) => (
              <li key={t.id} className="mb-4 break-inside-avoid rounded-3xl border border-line p-6">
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
