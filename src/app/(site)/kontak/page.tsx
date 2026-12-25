import type { Metadata } from "next";
import { PillLink } from "@/components/pill";
import { PageIntro, PekanbaruBadge } from "@/components/sections";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { getSettings } from "@/lib/data";
import { displayPhone, waLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi Jokyuu.Tugas lewat WhatsApp untuk konsultasi tugas dan harga.",
  alternates: { canonical: "/kontak" },
};

export default async function Page() {
  const s = await getSettings();
  return (
    <>
      <PageIntro title="Kontak" expression="thinking" message>Konsultasi harga dan detail tugas dilakukan langsung lewat WhatsApp.</PageIntro>
      <div className="wrap grid gap-4 lg:grid-cols-12">
        <section className="rounded-[1.75rem] bg-grape p-7 text-white md:p-10 lg:col-span-8">
          <h2 className="flex items-center gap-2.5 text-xl font-medium"><WhatsAppIcon className="size-7" /> WhatsApp</h2>
          <p className="my-8 font-display text-[clamp(2rem,1rem+5vw,4.5rem)] font-extrabold leading-none tracking-tight tabular-nums">{displayPhone(s.whatsapp)}</p>
          <PillLink tone="white" href={waLink(s.whatsapp, `Halo ${s.business_name}, saya mau konsultasi tugas.`)}>Mulai chat</PillLink>
        </section>
        <section className="flex flex-col justify-between gap-8 surface p-7 lg:col-span-4">
          <div>
            <h2 className="text-xl font-medium">Area layanan</h2>
            <p className="mt-2 text-muted">{s.service_area}</p>
          </div>
          <div>
            <PekanbaruBadge />
            <p className="mt-3 text-muted">Batasan ini hanya untuk tulis tangan. Layanan lain bisa dipesan dari mana saja.</p>
          </div>
        </section>
      </div>
    </>
  );
}
