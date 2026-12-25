import type { Metadata } from "next";
import { Cta, EmptyServices, PageIntro, PriceGroups } from "@/components/sections";
import { TERMS } from "@/lib/content";
import { getServices, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Daftar Harga",
  description: "Daftar harga tulis tangan, makalah, pengetikan, PowerPoint, rangkuman, desain, CV, dan bantuan tugas sekolah di Jokyuu.Tugas.",
  alternates: { canonical: "/harga" },
};

export default async function Page() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageIntro title="Daftar harga" expression="sleepy" message>Ramah di kantong mahasiswa. Ini tarif satuannya. Harga akhir dikabari admin lewat WhatsApp.</PageIntro>
      <div className="wrap">
        {services.length === 0 ? <EmptyServices settings={settings} /> : <PriceGroups services={services} phone={settings.whatsapp} />}
        <section className="mt-7 rounded-[1.75rem] border-2 border-dashed border-lilac p-6 md:p-8">
          <h2 className="text-2xl">Ketentuan pemesanan</h2>
          <ul className="mt-4 grid list-disc gap-x-10 gap-y-2 pl-5 marker:text-lilac md:grid-cols-2">
            {TERMS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </section>
      </div>
      <Cta settings={settings} />
    </>
  );
}
