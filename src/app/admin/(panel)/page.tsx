import Link from "next/link";
import { ORDER_COLUMNS, OrderList } from "@/components/admin/order-list";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/format";
import { STATUSES, type OrderSummary, type Status } from "@/lib/types";

type Stats = { total: number; by_status: Partial<Record<Status, number>>; due_soon: number; paid_this_month: number };

export default async function Page() {
  const { supabase } = await requireAdmin();
  const [stats, latest] = await Promise.all([
    supabase.rpc("order_stats"),
    supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(6),
  ]);
  if (stats.error || latest.error) throw new Error((stats.error ?? latest.error)?.message);
  const s = stats.data as Stats;
  const orders = latest.data as OrderSummary[];
  const tiles = [
    ["Total pesanan", s.total], ["Pesanan baru", s.by_status.baru ?? 0],
    ["Deadline ≤ 2 hari", s.due_soon], ["Pembayaran bulan ini", rupiah(s.paid_this_month)],
  ] as const;

  return (
    <>
      <h1 className="text-4xl font-medium">Ringkasan</h1>
      <dl className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-3xl bg-card p-5">
            <dt className="text-mist">{label}</dt>
            <dd className="font-display text-2xl font-semibold tabular-nums sm:text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mb-3 mt-10 text-2xl font-medium">Per status</h2>
      <ul className="flex flex-wrap gap-2">
        {Object.entries(STATUSES).map(([key, label]) => (
          <li key={key}>
            <Link href={`/admin/pesanan?status=${key}`} className="flex min-h-11 items-center gap-2 rounded-full border border-line px-4 hover:border-lilac">
              {label} <span className="font-semibold tabular-nums text-lilac">{s.by_status[key as Status] ?? 0}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mb-3 mt-10 flex items-center justify-between">
        <h2 className="text-2xl font-medium">Pesanan terbaru</h2>
        <Link href="/admin/pesanan" className="py-2 font-semibold text-lilac hover:underline">Lihat semua</Link>
      </div>
      {orders.length > 0 ? <OrderList orders={orders} /> : (
        <p className="rounded-3xl border border-dashed border-line p-8 text-mist">Belum ada pesanan. Pesanan dari form website akan muncul di sini.</p>
      )}
    </>
  );
}
