import type { Metadata } from "next";
import { FaqList } from "@/components/faq-list";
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
      <PageIntro title="Sering ditanya" expression="thinking" message>Kalau jawabannya belum ada di sini, tanya langsung lewat WhatsApp.</PageIntro>
      <div className="wrap"><div className="mx-auto max-w-3xl"><FaqList items={FAQ} /></div></div>
      <Cta settings={await getSettings()} />
    </>
  );
}
