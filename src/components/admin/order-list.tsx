import Link from "next/link";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { displayPhone, finalPriceLabel, formatDate, waLink } from "@/lib/format";
import { STATUSES, type OrderSummary, type Status } from "@/lib/types";

export const ORDER_COLUMNS = "id, code, customer_name, institution, deadline, status, final_price, created_at, customers(whatsapp), order_items(service_name)";

const TONES: Record<Status, string> = {
  menunggu: "bg-[#ffe3b8] text-ink",
  diproses: "bg-[#c9dcff] text-ink",
  selesai: "bg-[#cdeccb] text-ink",
  dibatalkan: "bg-[#f3d3da] text-ink",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${TONES[status]}`}>{STATUSES[status]}</span>;
}

export const customerChat = (o: Pick<OrderSummary, "code" | "customer_name" | "customers">) =>
  waLink(o.customers.whatsapp, `Halo ${o.customer_name}, ini admin Jokyuu.Tugas soal pesanan ${o.code}.`);

function Price({ value }: { value: number | null }) {
  return <span className={value === null ? "text-sm text-muted" : "font-semibold tabular-nums"}>{finalPriceLabel(value)}</span>;
}

function Actions({ order: o }: { order: OrderSummary }) {
  return (
    <span className="flex items-center gap-1.5">
      <Link href={`/admin/pesanan/${o.id}`} aria-label={`Detail ${o.code}`} className="inline-flex min-h-11 items-center rounded-full bg-lav px-4 font-semibold text-grape transition-colors hover:bg-soft">Detail</Link>
      <a href={customerChat(o)} target="_blank" rel="noopener noreferrer" aria-label={`Chat WhatsApp ${o.customer_name}`} title="Chat WhatsApp"
        className="grid size-11 place-items-center rounded-full text-grape transition-colors hover:bg-lav"><WhatsAppIcon /></a>
    </span>
  );
}

const services = (o: OrderSummary) => o.order_items.map((i) => i.service_name).join(", ");

/** Tabel di layar lebar, kartu di HP dan tablet. */
export function OrderList({ orders }: { orders: OrderSummary[] }) {
  return (
    <>
      <div className="surface hidden overflow-x-auto min-[1420px]:block">
        <table className="w-full text-left">
          <thead className="text-sm text-muted">
            <tr>{["No. pesanan", "Tanggal", "Pelanggan", "Universitas / Sekolah", "WhatsApp", "Layanan", "Deadline", "Harga akhir", "Status", "Aksi"].map((h) => <th key={h} className="whitespace-nowrap px-2.5 py-3 font-medium first:pl-5 nth-4:hidden min-[1760px]:nth-4:table-cell">{h}</th>)}</tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line/60 transition-colors hover:bg-paper [&>td]:px-2.5 [&>td]:py-3">
                <td className="whitespace-nowrap !pl-5 text-sm font-semibold">{o.code}</td>
                <td className="whitespace-nowrap text-sm">{formatDate(o.created_at)}</td>
                <td className="font-semibold">{o.customer_name}{o.institution && <span className="block text-sm font-normal text-muted min-[1760px]:hidden">{o.institution}</span>}</td>
                <td className="hidden text-sm min-[1760px]:table-cell">{o.institution || "Tidak diisi"}</td>
                <td className="whitespace-nowrap text-sm tabular-nums">{displayPhone(o.customers.whatsapp)}</td>
                <td className="text-sm">{services(o)}</td>
                <td className="whitespace-nowrap text-sm">{formatDate(o.deadline)}</td>
                <td className="whitespace-nowrap"><Price value={o.final_price} /></td>
                <td><StatusBadge status={o.status} /></td>
                <td><Actions order={o} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 min-[1420px]:hidden">
        {orders.map((o) => (
          <li key={o.id} className="surface p-5">
            <div className="flex items-start justify-between gap-3">
              <p><span className="block text-lg font-semibold">{o.customer_name}</span><span className="text-sm text-muted">{o.code}</span></p>
              <StatusBadge status={o.status} />
            </div>
            {o.institution && <p className="mt-2 text-muted">{o.institution}</p>}
            <p className="mt-2">{services(o)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div><dt className="text-muted">Dipesan</dt><dd>{formatDate(o.created_at)}</dd></div>
              <div><dt className="text-muted">Deadline</dt><dd>{formatDate(o.deadline)}</dd></div>
              <div><dt className="text-muted">WhatsApp</dt><dd className="tabular-nums">{displayPhone(o.customers.whatsapp)}</dd></div>
              <div><dt className="text-muted">Harga akhir</dt><dd><Price value={o.final_price} /></dd></div>
            </dl>
            <div className="mt-3"><Actions order={o} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}
