import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { OrderForm, OrdersClosed } from "@/components/order-form";
import { PageIntro } from "@/components/sections";
import { getServices, getSettings } from "@/lib/data";
import { todayJakarta, waLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pesan",
  description: "Isi form pesanan, lihat estimasi biaya, lalu konfirmasi lewat WhatsApp.",
  alternates: { canonical: "/pesan" },
};

export default function Page({ searchParams }: PageProps<"/pesan">) {
  return (
    <>
      <PageIntro title="Pesan">Pilih layanan, lihat estimasinya, lalu kirim. Tanpa akun dan tanpa bayar di website.</PageIntro>
      <div className="wrap">
        <Suspense fallback={<p className="min-h-96 text-mist">Memuat form…</p>}>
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
  return <OrderForm services={services} initialSlug={typeof layanan === "string" ? layanan : undefined} today={todayJakarta()} />;
}
