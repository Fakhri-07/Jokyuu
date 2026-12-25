import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { ORDER_COLUMNS, OrderList } from "@/components/admin/order-list";
import { primaryButton } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { STATUSES, type OrderSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Pesanan" };
const PAGE_SIZE = 20;

export default async function Page({ searchParams }: PageProps<"/admin/pesanan">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const status = typeof params.status === "string" && params.status in STATUSES ? params.status : "";
  // Hanya huruf, angka, spasi, dan strip: karakter lain punya arti khusus di filter PostgREST.
  const q = String(params.q ?? "").replace(/[^\p{L}\p{N} -]/gu, "").trim().slice(0, 60);
  const page = Math.max(1, Math.min(9999, Math.trunc(Number(params.hal)) || 1));

  let query = supabase.from("orders").select(ORDER_COLUMNS, { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`code.ilike.%${q}%,customer_name.ilike.%${q}%,institution.ilike.%${q}%`);
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  // PGRST103: halaman melewati data terakhir.
  if (error && error.code !== "PGRST103") throw new Error(error.message);
  const orders = (data ?? []) as unknown as OrderSummary[];
  const link = (next: { status?: string; hal?: number }) => {
    const p = new URLSearchParams();
    const s = next.status ?? status;
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    if (next.hal && next.hal > 1) p.set("hal", String(next.hal));
    return `/admin/pesanan${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <h1 className="text-4xl font-medium">Riwayat pesanan</h1>
      <form className="mt-6 flex gap-2" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} key={q} type="search" aria-label="Cari kode, nama, atau sekolah" placeholder="Cari kode, nama, atau sekolah" className="field max-w-sm" />
        <button className={primaryButton}>Cari</button>
      </form>
      <nav aria-label="Filter status" className="my-5 flex gap-2 overflow-x-auto pb-1">
        {[["", "Semua"], ...Object.entries(STATUSES)].map(([key, label]) => (
          <Link key={key} href={link({ status: key })} aria-current={key === status ? "true" : undefined}
            className="flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 hover:border-grape aria-[current=true]:border-grape aria-[current=true]:bg-grape aria-[current=true]:text-white">
            {label}
          </Link>
        ))}
      </nav>
      {orders.length > 0 ? <OrderList orders={orders} /> : (
        <EmptyState title={q || status ? "Tidak ada pesanan yang cocok" : "Belum ada pesanan"}>
          {q || status ? "Coba kata kunci atau status lain." : "Pesanan dari form website akan muncul di sini."}
        </EmptyState>
      )}
      <div className="mt-5 flex items-center justify-between gap-4">
        {page > 1 ? <Link href={link({ hal: page - 1 })} className="py-2 font-semibold text-grape">Sebelumnya</Link> : <span />}
        {(count ?? 0) > page * PAGE_SIZE && <Link href={link({ hal: page + 1 })} className="py-2 font-semibold text-grape">Berikutnya</Link>}
      </div>
    </>
  );
}
