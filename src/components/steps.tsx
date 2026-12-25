import { ClipboardPen, Laptop, MessageCircleHeart, PartyPopper } from "lucide-react";
import { Reveal } from "@/components/reveal";

const STEPS = [
  [ClipboardPen, "Isi form pesanan", "Pilih layanan, jumlah, dan deadline. Estimasi biayanya langsung terlihat."],
  [MessageCircleHeart, "Konfirmasi di WhatsApp", "Kirim kode pesananmu. File, detail, dan harga akhir disepakati di sini."],
  [Laptop, "Kami kerjakan", "Tugas dikerjakan sesuai kesepakatan. Ada pertanyaan? Chat saja."],
  [PartyPopper, "Terima hasilnya", "Kalau ada kesalahan pengerjaan dari kami, revisinya gratis."],
] as const;

export function Steps() {
  return (
    <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      <li aria-hidden className="absolute inset-x-[10%] top-8 hidden border-t-[3px] border-dotted border-lilac lg:block" />
      {STEPS.map(([Icon, title, text], i) => (
        <li key={title}>
          <Reveal delay={i * 0.08} className="group flex gap-4 lg:flex-col">
            <span className="relative grid size-16 shrink-0 place-items-center rounded-full border-4 border-paper bg-grape text-white transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <Icon className="size-7" aria-hidden />
              <span aria-hidden className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-star font-display text-sm font-extrabold text-ink">{i + 1}</span>
            </span>
            <span>
              <h3 className="text-xl">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </span>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
