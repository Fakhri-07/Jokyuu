import type { Metadata } from "next";
import { Cta, EmptyServices, groupServices, PageIntro, PekanbaruBadge, PriceRow } from "@/components/sections";
import { TERMS } from "@/lib/content";
import { getServices, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Daftar Harga",
  description: "Daftar harga tulis tangan, pengetikan, formatting, PowerPoint, rangkuman, dan desain di Jokyuu.Tugas.",
  alternates: { canonical: "/harga" },
};

export default async function Page() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const groups = groupServices(services);
  return (
    <>
      <PageIntro title="Daftar harga">Ramah di kantong mahasiswa. Harga akhir disepakati lewat WhatsApp sebelum dikerjakan.</PageIntro>
      <div className="wrap">
        {groups.length === 0 ? <EmptyServices settings={settings} /> : (
          <div className="gap-4 lg:columns-2">
            {groups.map(({ category, label, items }) => (
              <section key={category} className="mb-4 break-inside-avoid rounded-3xl border border-line bg-card p-6 md:p-7">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-medium">{label}</h2>
                  {items.some((s) => s.pekanbaru_only) && <PekanbaruBadge />}
                </div>
                <ul>{items.map((s) => <PriceRow key={s.id} service={s} />)}</ul>
              </section>
            ))}
          </div>
        )}
        <section className="mt-12 rounded-3xl border-2 border-dashed border-brand p-6 md:p-8">
          <h2 className="font-hand text-3xl text-lilac">Ketentuan pemesanan</h2>
          <ul className="mt-4 grid list-disc gap-x-10 gap-y-2 pl-5 marker:text-lilac md:grid-cols-2">
            {TERMS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </section>
      </div>
      <Cta settings={settings} />
    </>
  );
}
