import { BadgeCheck, FileText, IdCard, MessagesSquare, NotebookText, Palette, PenLine, PiggyBank, Presentation, School, Star as StarIcon, Zap } from "lucide-react";
import Link from "next/link";
import { Heart, Paper, Pencil, Squiggle, Star } from "@/components/deco";
import { FaqList } from "@/components/faq-list";
import { Mascot } from "@/components/mascot";
import { outlineButton, PillLink } from "@/components/pill";
import { Reveal } from "@/components/reveal";
import { Cta, EmptyServices, groupServices, PekanbaruBadge, PriceGroups, WhatsAppOrder } from "@/components/sections";
import { Steps } from "@/components/steps";
import { FAQ, WA_MESSAGES } from "@/lib/content";
import { getServices, getSettings, getTestimonials } from "@/lib/data";
import { startingPrice } from "@/lib/format";
import type { Category } from "@/lib/types";

const CARDS: Record<Category, { icon: typeof PenLine; text: string; span: string }> = {
  "tulis-tangan": { icon: PenLine, text: "Membantu menulis tugas dengan tulisan tangan yang rapi.", span: "lg:col-span-5" },
  dokumen: { icon: FileText, text: "Bantuan penyusunan makalah, pengetikan Word, formatting, dan editing dokumen.", span: "lg:col-span-7" },
  powerpoint: { icon: Presentation, text: "Pembuatan dan perapian presentasi agar lebih menarik dan terstruktur.", span: "lg:col-span-4" },
  rangkuman: { icon: NotebookText, text: "Membantu merangkum materi perkuliahan agar lebih ringkas dan mudah dipelajari.", span: "lg:col-span-4" },
  desain: { icon: Palette, text: "Pembuatan poster sederhana dan desain pengumuman.", span: "lg:col-span-4" },
  cv: { icon: IdCard, text: "CV yang rapi, menarik, dan profesional untuk melamar kerja, magang, atau organisasi.", span: "lg:col-span-6" },
  "tugas-sekolah": { icon: School, text: "Untuk siswa SMP, SMA, dan SMK: rangkuman, makalah, PPT, sampai pembahasan latihan soal.", span: "lg:col-span-6" },
};

const REASONS = [
  [PiggyBank, "Ramah di kantong", "Semua harga terbuka di website, tanpa perlu tebak-tebakan."],
  [BadgeCheck, "Revisi gratis", "Berlaku untuk kesalahan pengerjaan dari kami."],
  [MessagesSquare, "Konsultasi dulu", "Detail tugas dan harga dibahas sebelum dikerjakan."],
  [Zap, "Praktis", "Pesan dari HP tanpa bikin akun, lanjut lewat WhatsApp."],
] as const;

export default async function Home() {
  const [settings, services, testimonials] = await Promise.all([getSettings(), getServices(), getTestimonials()]);
  const groups = groupServices(services);

  return (
    <>
      <section className="relative overflow-hidden bg-lav">
        <div className="wrap relative grid items-center gap-8 pb-14 pt-10 lg:min-h-[40rem] lg:grid-cols-[1.12fr_1fr] lg:pb-16 lg:pt-8">
          <div>
            <h1 className="text-[clamp(2.35rem,1.2rem+4.7vw,4.35rem)] leading-[1.08] tracking-[-0.03em]">
              Deadline Menyerang? Tenang, Ada{" "}
              <span className="relative inline-block text-grape">
                Jokyuu.Tugas!
                <Squiggle className="absolute -bottom-2 left-0 h-3 w-full text-pink" />
              </span>
            </h1>
            <p className="mt-7 max-w-[46ch] text-lg text-muted">
              Teman terbaikmu untuk membantu urusan tugas, dokumen, makalah, dan berbagai kebutuhan perkuliahan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PillLink href="/pesan">Pesan Sekarang</PillLink>
              <Link href="/layanan" className={outlineButton}>Lihat Layanan</Link>
            </div>
          </div>
          <div className="relative mx-auto w-fit">
            <div aria-hidden className="absolute -inset-x-6 bottom-0 top-[18%] rounded-[46%_54%_50%_50%/58%_54%_46%_42%] bg-soft lg:-inset-x-12" />
            <Star className="absolute -left-5 top-[24%] w-8 animate-twinkle text-star lg:-left-10 lg:w-10" />
            <Heart className="absolute -right-3 top-[46%] w-7 rotate-12 animate-twinkle text-pink [animation-delay:-1.5s] lg:-right-8 lg:w-9" />
            <Paper className="absolute -left-14 bottom-[14%] hidden w-16 -rotate-12 lg:block" />
            <Pencil className="absolute -right-14 bottom-[8%] hidden w-16 rotate-6 lg:block" />
            <Mascot expression="welcome" size="xl" message float preload />
          </div>
        </div>
      </section>

      <section className="wrap mt-20">
        <div className="mb-8 flex flex-col-reverse items-center justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="w-full md:pb-4">
            <h2 className="title">Layanan unggulan</h2>
            <p className="mt-3 max-w-[46ch] text-lg text-muted">Pilih yang kamu butuhkan. Beberapa layanan bisa digabung dalam satu pesanan.</p>
          </Reveal>
          <Mascot expression="working" message size="sm" side="left" float className="shrink-0 md:mr-6" />
        </div>
        {groups.length === 0 ? <EmptyServices settings={settings} /> : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {groups.map(({ category, label, items }, i) => {
              const { icon: Icon, text, span } = CARDS[category];
              return (
                <li key={category} className={span}>
                  <Reveal delay={(i % 3) * 0.07} className="h-full">
                    <article className="surface group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                      <span className="flex items-start justify-between gap-3">
                        <span className="grid size-13 place-items-center rounded-2xl bg-lav text-grape transition duration-300 group-hover:-rotate-6 group-hover:bg-grape group-hover:text-white"><Icon className="size-6" aria-hidden /></span>
                        {items.some((s) => s.pekanbaru_only) && <PekanbaruBadge />}
                      </span>
                      <h3 className="mt-4 text-2xl"><Link href={`/layanan#${category}`} className="transition-colors hover:text-grape">{label}</Link></h3>
                      <p className="mt-1 max-w-[44ch] text-muted">{text}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-6">
                        <p className="font-display text-lg font-extrabold text-grape">{startingPrice(items)}</p>
                        <WhatsAppOrder phone={settings.whatsapp} message={WA_MESSAGES[category]} about={label} />
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="wrap mt-24">
        <Reveal className="rounded-[2.25rem] bg-ink px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
          <h2 className="title max-w-[18ch]">Kenapa pilih Jokyuu.Tugas?</h2>
          <ul className="mt-9 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {REASONS.map(([Icon, title, text]) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-0.5 size-8 shrink-0 text-pink" strokeWidth={1.75} aria-hidden />
                <div>
                  <h3 className="text-xl">{title}</h3>
                  <p className="mt-1 max-w-[38ch] text-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="wrap mt-24">
        <Reveal><h2 className="title mb-9">Cara pesannya gampang</h2></Reveal>
        <Steps />
      </section>

      {services.length > 0 && (
        <section className="mt-24 bg-lav py-16">
          <div className="wrap">
            <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h2 className="title">Daftar harga</h2>
                <p className="mt-3 max-w-[48ch] text-lg text-muted">Tekan tombol di kategori yang kamu butuhkan untuk langsung chat dengan kami.</p>
              </div>
              <Link href="/harga" className={outlineButton}>Lihat ketentuan</Link>
            </Reveal>
            <Reveal><PriceGroups services={services} phone={settings.whatsapp} /></Reveal>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="wrap mt-24">
          <div className="mb-8 flex flex-col-reverse items-center justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="w-full md:pb-4"><h2 className="title">Kata mereka</h2></Reveal>
            <Mascot expression="happy" message size="sm" side="left" float className="shrink-0 md:mr-6" />
          </div>
          <ul className="gap-4 sm:columns-2 lg:columns-3">
            {testimonials.map((t) => (
              <li key={t.id} className="surface mb-4 break-inside-avoid p-6">
                <p className="flex gap-1 text-[#e0ab2b]" aria-label={`${t.rating} dari 5 bintang`} role="img">
                  {Array.from({ length: t.rating }, (_, i) => <StarIcon key={i} className="size-4.5 fill-current" aria-hidden />)}
                </p>
                <blockquote className="mt-3 text-lg">{t.content}</blockquote>
                <p className="mt-4 font-semibold">{t.name}{t.role && <span className="font-normal text-muted">, {t.role}</span>}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap mt-24 grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-12">
        <div className="flex flex-col items-center gap-6 lg:items-start">
          <Reveal className="w-full">
            <h2 className="title">Sering ditanya</h2>
            <Link href="/faq" className="mt-2 inline-block py-2 font-semibold text-grape underline decoration-lilac underline-offset-4 hover:decoration-grape">Lihat semua pertanyaan</Link>
          </Reveal>
          <Mascot expression="thinking" message size="md" float />
        </div>
        <Reveal><FaqList items={FAQ.slice(0, 5)} /></Reveal>
      </section>

      <Cta settings={settings} />
    </>
  );
}
