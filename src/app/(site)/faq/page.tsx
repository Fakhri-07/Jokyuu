import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Cta, PageIntro } from "@/components/sections";
import { FAQ } from "@/lib/content";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Jawaban soal harga, deadline, revisi, pembayaran, dan area layanan Jokyuu.Tugas.",
  alternates: { canonical: "/faq" },
};

export default async function Page() {
  return (
    <>
      <PageIntro title="Sering ditanya">Kalau jawabannya belum ada di sini, tanya langsung lewat WhatsApp.</PageIntro>
      <div className="wrap">
        <div className="max-w-3xl border-b border-line">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group border-t border-line">
              <summary className="flex list-none items-center justify-between gap-6 py-5 font-display text-xl font-medium hover:text-lilac">
                {q}
                <Plus className="size-5 shrink-0 text-lilac transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-[62ch] pb-6 text-mist">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <Cta settings={await getSettings()} />
    </>
  );
}
