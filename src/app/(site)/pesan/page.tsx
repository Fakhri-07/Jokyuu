import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { OrderForm, OrdersClosed } from "@/components/order-form";
import { PageIntro } from "@/components/sections";
import { getServices, getSettings } from "@/lib/data";
import { todayJakarta, waLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pesan",
  description: "Pilih layanan, ceritakan tugasmu, dan kirim pesanan. Admin mengabari harga akhirnya lewat WhatsApp.",
  alternates: { canonical: "/pesan" },
};

export default function Page({ searchParams }: PageProps<"/pesan">) {
  return (
    <>
      <PageIntro title="Pesan">Pilih layanan dan ceritakan tugasmu. Admin akan mengabari harga akhirnya lewat WhatsApp.</PageIntro>
      <div className="wrap">
        <Suspense fallback={<FormSkeleton />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/pesan">, "searchParams">) {
  const [{ layanan }, services, settings] = await Promise.all([searchParams, getServices(), getSettings()]);
  await io();
  if (!settings.orders_open || services.length === 0) return <OrdersClosed whatsappUrl={waLink(settings.whatsapp)} />;
  const slug = typeof layanan === "string" ? layanan : undefined;
  return <OrderForm key={slug} services={services} initialSlug={slug} today={todayJakarta()} />;
}

function FormSkeleton() {
  return (
    <div role="status" aria-label="Memuat form" className="grid animate-pulse gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">{[0, 1, 2].map((i) => <div key={i} className="h-44 rounded-[1.75rem] bg-lav" />)}</div>
      <div className="h-72 rounded-[1.75rem] bg-lav lg:col-span-4" />
    </div>
  );
}
