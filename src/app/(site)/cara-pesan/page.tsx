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
      <PageIntro title="Cara pesan">Empat langkah, tanpa perlu bikin akun.</PageIntro>
      <div className="wrap grid gap-16">
        <Steps />
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl bg-cream p-7 text-ink">
            <h2 className="text-2xl font-medium">Siapkan sebelum pesan</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>Perintah atau instruksi tugasnya.</li>
              <li>Perkiraan jumlah halaman atau slide.</li>
              <li>Tanggal deadline.</li>
              <li>File, foto, atau materi pendukung untuk dikirim lewat WhatsApp.</li>
            </ul>
          </section>
          <section className="rounded-3xl border-2 border-dashed border-brand p-7">
            <h2 className="text-2xl font-medium">Ketentuan</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-lilac">{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>
      </div>
      <Cta settings={await getSettings()} />
    </>
  );
}
