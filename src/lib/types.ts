export const CATEGORIES = {
  "tulis-tangan": "Jasa Tulis Tangan",
  dokumen: "Makalah dan Dokumen",
  powerpoint: "PowerPoint",
  rangkuman: "Rangkuman Materi",
  desain: "Desain",
  cv: "Pembuatan CV",
  "tugas-sekolah": "Bantuan Tugas Sekolah",
} as const;
export type Category = keyof typeof CATEGORIES;

export const PRICE_TYPES = {
  fixed: "Harga pas",
  starting: "Mulai dari",
  range: "Rentang harga",
  custom: "Hubungi admin untuk harga",
} as const;
export type PriceType = keyof typeof PRICE_TYPES;

export const STATUSES = {
  menunggu: "Menunggu",
  diproses: "Diproses",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
} as const;
export type Status = keyof typeof STATUSES;

export const PAYMENT_METHODS = {
  tunai: "Tunai",
  transfer: "Transfer",
  "e-wallet": "E-wallet",
  lainnya: "Lainnya",
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;

export type Priced = { price_type: PriceType; price_min: number | null; price_max: number | null };

export type Service = Priced & {
  id: string;
  slug: string;
  category: Category;
  name: string;
  description: string;
  note: string;
  unit: string;
  per_unit: boolean;
  pekanbaru_only: boolean;
  is_active: boolean;
  sort_order: number;
};

export type Settings = {
  business_name: string;
  slogan: string;
  whatsapp: string;
  service_area: string;
  about: string;
  announcement: string;
  orders_open: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  content: string;
  rating: number;
  is_published: boolean;
};

export type OrderItem = Priced & { id: string; service_name: string; unit: string; quantity: number | null; details: Record<string, string> };

export type Payment = {
  id: string;
  amount: number;
  method: PaymentMethod;
  note: string;
  paid_at: string;
};

export type OrderSummary = {
  id: string;
  code: string;
  customer_name: string;
  /** Universitas atau sekolah. Kosong pada pesanan lama. */
  institution: string;
  deadline: string;
  status: Status;
  /** Diisi admin. null: belum ditentukan. */
  final_price: number | null;
  created_at: string;
  customers: { whatsapp: string };
  order_items: { service_name: string }[];
};

export type OrderDetail = Omit<OrderSummary, "order_items"> & {
  description: string;
  notes: string;
  admin_notes: string;
  pekanbaru_confirmed: boolean;
  order_items: OrderItem[];
  payments: Payment[];
  order_status_history: { id: number; status: Status; created_at: string }[];
};
