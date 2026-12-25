import type { Metadata } from "next";
import { SleepyCat } from "@/components/art";
import { Cta, PageIntro } from "@/components/sections";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Jokyuu.Tugas, teman mahasiswa dan pelajar Pekanbaru saat deadline menyerang.",
  alternates: { canonical: "/tentang" },
};

const PROMISES = [
  ["Praktis", "Pesan dari HP, tanpa akun. Sisanya dibahas lewat WhatsApp."],
  ["Rapi", "Kesalahan pengerjaan dari kami direvisi gratis."],
  ["Bersahabat", "Harga terbuka di website dan dikonsultasikan sebelum mulai."],
] as const;

export default async function Page() {
  const s = await getSettings();
  return (
    <>
      <PageIntro title="Tentang kami">{s.about || `${s.business_name} membantu mahasiswa dan pelajar membereskan urusan tugas.`}</PageIntro>
      <div className="wrap grid items-center gap-10 lg:grid-cols-2">
        <div className="rounded-3xl bg-card p-6 pb-0 md:p-10 md:pb-4"><SleepyCat className="w-full" /></div>
        <div>
          <dl>
            {PROMISES.map(([title, text]) => (
              <div key={title} className="border-t border-line py-6 first:border-0 first:pt-0">
                <dt className="font-display text-3xl font-medium">{title}</dt>
                <dd className="mt-1.5 max-w-[46ch] text-mist">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line pt-6 text-mist">Area layanan: <span className="text-cream">{s.service_area}</span></p>
        </div>
      </div>
      <Cta settings={s} />
    </>
  );
}
