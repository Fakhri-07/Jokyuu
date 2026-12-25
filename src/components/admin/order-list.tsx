import Link from "next/link";
import { estimateLabel, formatDate, formatDateTime, rupiah } from "@/lib/format";
import { STATUSES, type OrderSummary, type Status } from "@/lib/types";

export const ORDER_COLUMNS = "id, code, customer_name, deadline, status, estimate_min, estimate_max, final_price, created_at";

const TONES: Record<Status, string> = {
  baru: "bg-lilac text-ink",
  dikonfirmasi: "bg-[#ffe3b8] text-ink",
  dikerjakan: "bg-[#b9d3ff] text-ink",
  revisi: "bg-rose text-ink",
  selesai: "bg-lime text-ink",
  dibatalkan: "border border-line text-mist",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${TONES[status]}`}>{STATUSES[status]}</span>;
}

export function OrderList({ orders }: { orders: OrderSummary[] }) {
  return (
    <ul className="overflow-hidden rounded-3xl border border-line">
      {orders.map((o) => (
        <li key={o.id} className="border-t border-line/60 first:border-0">
          <Link href={`/admin/pesanan/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-card md:grid-cols-[1.4fr_1fr_1fr_8rem]">
            <span>
              <span className="block font-semibold">{o.customer_name}</span>
              <span className="text-sm text-mist">{o.code}, {formatDateTime(o.created_at)}</span>
            </span>
            <span className="order-3 text-sm text-mist md:order-none md:text-base">Deadline {formatDate(o.deadline)}</span>
            <span className="order-4 text-right tabular-nums md:order-none">
              {o.final_price !== null ? rupiah(o.final_price) : estimateLabel({ min: o.estimate_min, max: o.estimate_max })}
            </span>
            <span className="text-right"><StatusBadge status={o.status} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
