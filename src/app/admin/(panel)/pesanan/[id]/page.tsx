import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { deleteOrder, deletePayment } from "@/app/actions/admin";
import { OrderUpdateForm, PaymentForm } from "@/components/admin/order-forms";
import { StatusBadge } from "@/components/admin/order-list";
import { DeleteButton } from "@/components/form";
import { outlineButton } from "@/components/pill";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { requireAdmin } from "@/lib/auth";
import { displayPhone, estimate, estimateLabel, formatDate, formatDateTime, priceLabel, rupiah, todayJakarta, waLink } from "@/lib/format";
import { PAYMENT_METHODS, STATUSES, type OrderDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Detail pesanan" };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-3xl bg-card p-6"><h2 className="mb-4 text-xl font-medium">{title}</h2>{children}</section>;
}

export default async function Page({ params }: PageProps<"/admin/pesanan/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data, error } = await supabase
    .from("orders")
    .select("*, customers(whatsapp), order_items(*), payments(*), order_status_history(id, status, created_at)")
    .eq("id", id)
    .order("paid_at", { referencedTable: "payments" })
    .order("id", { referencedTable: "order_status_history", ascending: false })
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const o = data as OrderDetail;
  const paid = o.payments.reduce((sum, p) => sum + p.amount, 0);
  const phone = o.customers.whatsapp;

  return (
    <>
      <Link href="/admin/pesanan" className="inline-block py-2 text-mist hover:text-cream">Semua pesanan</Link>
      <div className="mb-6 mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-medium sm:text-4xl">{o.code}</h1>
        <StatusBadge status={o.status} />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Panel title="Pelanggan">
            <p className="text-lg font-semibold">{o.customer_name}</p>
            <p className="text-mist">{displayPhone(phone)}</p>
            <a href={waLink(phone, `Halo ${o.customer_name}, ini admin Jokyuu.Tugas soal pesanan ${o.code}.`)}
              target="_blank" rel="noopener noreferrer" className={`mt-4 ${outlineButton}`}><WhatsAppIcon /> Chat pelanggan</a>
          </Panel>
          <Panel title="Rincian">
            <ul>
              {o.order_items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 border-t border-line/60 py-2.5 first:border-0 first:pt-0">
                  <span>{i.service_name}<span className="block text-sm text-mist">{priceLabel(i)}{i.unit && ` × ${i.quantity} ${i.unit}`}</span></span>
                  <span className="tabular-nums">{estimateLabel(estimate([{ ...i, per_unit: true }]))}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between gap-4 border-t border-line pt-3 font-semibold">
              <span>Estimasi</span><span className="tabular-nums">{estimateLabel({ min: o.estimate_min, max: o.estimate_max })}</span>
            </p>
            <dl className="mt-6 space-y-4">
              <div><dt className="text-sm text-mist">Deadline</dt><dd className="font-semibold">{formatDate(o.deadline)}</dd></div>
              <div><dt className="text-sm text-mist">Deskripsi</dt><dd className="whitespace-pre-wrap">{o.description}</dd></div>
              {o.notes && <div><dt className="text-sm text-mist">Catatan pelanggan</dt><dd className="whitespace-pre-wrap">{o.notes}</dd></div>}
              {o.pekanbaru_confirmed && <div><dt className="text-sm text-mist">Lokasi</dt><dd>Pelanggan mengonfirmasi berada di Pekanbaru</dd></div>}
            </dl>
          </Panel>
          <Panel title="Pembayaran">
            {o.payments.length === 0 ? <p className="text-mist">Belum ada pembayaran.</p> : (
              <ul>
                {o.payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 border-t border-line/60 py-2 first:border-0">
                    <span><span className="font-semibold tabular-nums">{rupiah(p.amount)}</span> <span className="text-mist">{PAYMENT_METHODS[p.method]}, {formatDate(p.paid_at)}{p.note && `. ${p.note}`}</span></span>
                    <DeleteButton action={deletePayment} id={p.id} label="Hapus" confirm={`Hapus catatan pembayaran ${rupiah(p.amount)}?`} />
                  </li>
                ))}
              </ul>
            )}
            <p className="mb-6 mt-3 border-t border-line pt-3 font-semibold">
              Dibayar {rupiah(paid)}
              {o.final_price !== null && (paid >= o.final_price ? ", lunas" : `, sisa ${rupiah(o.final_price - paid)}`)}
            </p>
            {/* key: form kosong lagi setelah pembayaran tercatat */}
            <PaymentForm key={o.payments.length} orderId={o.id} today={todayJakarta()} />
          </Panel>
        </div>
        <div className="space-y-4">
          <Panel title="Kelola pesanan"><OrderUpdateForm order={{ id: o.id, status: o.status, final_price: o.final_price, admin_notes: o.admin_notes }} /></Panel>
          <Panel title="Riwayat status">
            <ol className="space-y-2">
              {o.order_status_history.map((h) => (
                <li key={h.id} className="flex justify-between gap-4"><span>{STATUSES[h.status]}</span><span className="text-mist">{formatDateTime(h.created_at)}</span></li>
              ))}
            </ol>
          </Panel>
          <DeleteButton action={deleteOrder} id={o.id} label="Hapus pesanan ini" confirm={`Hapus pesanan ${o.code} beserta catatan pembayarannya? Tindakan ini tidak bisa dibatalkan.`} />
        </div>
      </div>
    </>
  );
}
