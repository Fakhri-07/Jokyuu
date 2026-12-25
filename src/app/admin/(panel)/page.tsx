import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { ORDER_COLUMNS, OrderList } from "@/components/admin/order-list";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/format";
import type { OrderSummary, Status } from "@/lib/types";

type Stats = { total: number; by_status: Partial<Record<Status, number>>; due_soon: number; revenue: number };

export default async function Page() {
  const { supabase } = await requireAdmin();
  const [stats, latest] = await Promise.all([
    supabase.rpc("order_stats"),
    supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(6),
  ]);
  if (stats.error || latest.error) throw new Error((stats.error ?? latest.error)?.message);
  const s = stats.data as Stats;
  const orders = latest.data as unknown as OrderSummary[];
  const tiles = [
    ["Total pesanan", s.total, ""], ["Menunggu", s.by_status.menunggu ?? 0, "?status=menunggu"],
    ["Diproses", s.by_status.diproses ?? 0, "?status=diproses"], ["Selesai", s.by_status.selesai ?? 0, "?status=selesai"],
  ] as const;

  return (
    <>
      <h1 className="text-4xl font-medium">Ringkasan</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-[repeat(4,1fr)_1.6fr]">
        {tiles.map(([label, value, filter]) => (
          <Link key={label} href={`/admin/pesanan${filter}`} className="surface p-5 transition-colors hover:bg-lav">
            <span className="block font-display text-3xl font-extrabold tabular-nums">{value}</span>
            <span className="text-muted">{label}</span>
          </Link>
        ))}
        <div className="col-span-2 rounded-[1.75rem] bg-grape p-5 text-white xl:col-span-1">
          <p className="font-display text-3xl font-extrabold tabular-nums">{rupiah(s.revenue)}</p>
          <p className="text-soft">Pendapatan dari pesanan selesai</p>
        </div>
      </div>
      {s.due_soon > 0 && <p className="mt-4 rounded-2xl bg-blush px-5 py-3 font-medium">{s.due_soon} pesanan belum selesai dan deadline-nya paling lambat lusa.</p>}
      <div className="mb-3 mt-10 flex items-center justify-between">
        <h2 className="text-2xl font-medium">Pesanan terbaru</h2>
        <Link href="/admin/pesanan" className="py-2 font-semibold text-grape hover:underline">Lihat riwayat</Link>
      </div>
      {orders.length > 0 ? <OrderList orders={orders} /> : (
        <EmptyState title="Belum ada pesanan">Pesanan dari form website akan muncul di sini.</EmptyState>
      )}
    </>
  );
}
