import type { Metadata } from "next";
import { PillLink } from "@/components/pill";
import { Cta, EmptyServices, groupServices, PageIntro, PekanbaruBadge } from "@/components/sections";
import { getServices, getSettings } from "@/lib/data";
import { priceLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Layanan",
  description: "Tulis tangan khusus Pekanbaru, pengetikan Word, formatting dan editing dokumen, PowerPoint, rangkuman materi, dan desain sederhana.",
  alternates: { canonical: "/layanan" },
};

export default async function Page() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const groups = groupServices(services);
  return (
    <>
      <PageIntro title="Layanan">Pilih yang kamu butuhkan. Beberapa layanan bisa digabung dalam satu pesanan.</PageIntro>
      <div className="wrap space-y-16">
        {groups.length === 0 && <EmptyServices settings={settings} />}
        {groups.map(({ category, label, items }) => (
          <section key={category} id={category} className="grid scroll-mt-24 gap-6 border-t border-line pt-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-3xl font-medium">{label}</h2>
              {items.some((s) => s.pekanbaru_only) && <div className="mt-3"><PekanbaruBadge /></div>}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {items.map((s) => (
                <li key={s.id} className="flex flex-col rounded-3xl bg-card p-6">
                  <h3 className="text-xl font-medium">{s.name}</h3>
                  <p className="mt-1.5 text-mist">{s.description}</p>
                  {s.note && <p className="mt-2 text-sm text-mist">{s.note}</p>}
                  <p className="mt-auto pt-5 font-display text-xl font-semibold text-lilac">
                    {priceLabel(s)}{s.per_unit && <span className="font-sans text-sm font-normal text-mist"> /{s.unit}</span>}
                  </p>
                  <div className="mt-4"><PillLink href={`/pesan?layanan=${s.slug}`}>Pesan ini</PillLink></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Cta settings={settings} />
    </>
  );
}
