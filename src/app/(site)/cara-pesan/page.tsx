import type { Metadata } from "next";
import { Cta, PageIntro } from "@/components/sections";
import { Steps } from "@/components/steps";
import { TERMS } from "@/lib/content";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Cara Pemesanan",
  description: "Empat langkah pesan di Jokyuu.Tugas: isi form, konfirmasi lewat WhatsApp, dikerjakan, lalu terima hasilnya.",
  alternates: { canonical: "/cara-pesan" },
};

export default async function Page() {
  return (
    <>
      <PageIntro title="Cara pesan" expression="working" message>Empat langkah, tanpa perlu bikin akun.</PageIntro>
      <div className="wrap grid gap-16">
        <Steps />
        <div className="grid gap-4 md:grid-cols-2">
          <section className="surface p-7">
            <h2 className="text-2xl">Siapkan sebelum pesan</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>Perintah atau instruksi tugasnya.</li>
              <li>Perkiraan jumlah halaman atau slide.</li>
              <li>Tanggal deadline.</li>
              <li>File, foto, atau materi pendukung untuk dikirim lewat WhatsApp.</li>
            </ul>
          </section>
          <section className="rounded-[1.75rem] border-2 border-dashed border-lilac p-7">
            <h2 className="text-2xl">Ketentuan</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-grape">{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>
      </div>
      <Cta settings={await getSettings()} />
    </>
  );
}
