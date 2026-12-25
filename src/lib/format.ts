import type { Priced } from "./types";

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export function priceLabel(s: Priced) {
  if (s.price_type === "custom" || s.price_min === null) return "Menyesuaikan";
  if (s.price_type === "range" && s.price_max !== null) return `${rupiah(s.price_min)}–${rupiah(s.price_max)}`;
  if (s.price_type === "starting") return `Mulai ${rupiah(s.price_min)}`;
  return s.price_min === 0 ? "Gratis" : rupiah(s.price_min);
}

/** Harga terendah satu kategori, misalnya "Mulai Rp1.000/halaman". Layanan gratis tidak dihitung. */
export function startingPrice(items: (Priced & { per_unit: boolean; unit: string })[]) {
  const priced = items.filter((s) => s.price_min);
  if (priced.length === 0) return "Menyesuaikan";
  const lowest = priced.reduce((a, b) => ((b.price_min ?? 0) < (a.price_min ?? 0) ? b : a));
  const label = priced.length === 1 ? priceLabel(lowest) : `Mulai ${rupiah(lowest.price_min ?? 0)}`;
  return lowest.per_unit ? `${label}/${lowest.unit}` : label;
}

export type Estimate = { min: number; max: number | null };

/** Pratinjau di browser. Angka yang disimpan selalu dihitung ulang oleh create_order di database. */
export function estimate(items: (Priced & { per_unit: boolean; quantity: number })[]): Estimate {
  let min = 0;
  let max: number | null = 0;
  for (const i of items) {
    const qty = i.per_unit ? i.quantity : 1;
    min += (i.price_min ?? 0) * qty;
    if (i.price_type === "starting" || i.price_type === "custom") max = null;
    else if (max !== null) max += (i.price_max ?? i.price_min ?? 0) * qty;
  }
  return { min, max };
}

export function estimateLabel({ min, max }: Estimate) {
  if (max === null) return min === 0 ? "Menyesuaikan" : `Mulai ${rupiah(min)}`;
  if (max === min) return min === 0 ? "Gratis" : rupiah(min);
  return `${rupiah(min)}–${rupiah(max)}`;
}

/** "0822…", "+62 822…", "822…" → "62822…"; null bila tidak valid. */
export function normalizePhone(input: string) {
  let n = input.replace(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  else if (n.startsWith("8")) n = "62" + n;
  return /^62\d{8,13}$/.test(n) ? n : null;
}

export const displayPhone = (wa: string) => wa.replace(/^62/, "0").replace(/(\d{4})(?=\d)/g, "$1 ");

export const waLink = (phone: string, text?: string) =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

const TZ = "Asia/Jakarta";
export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
export const formatDateTime = (d: string) =>
  new Date(d).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });
/** Tanggal hari ini di Pekanbaru, format YYYY-MM-DD. */
export const todayJakarta = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
