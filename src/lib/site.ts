import type { Settings } from "./types";

/** Dipakai hanya bila tabel site_settings belum bisa dibaca (database belum disambungkan). */
export const DEFAULT_SETTINGS: Settings = {
  business_name: "Jokyuu.Tugas",
  slogan: "Teman Saat Deadline Menyerang!",
  whatsapp: "6282278421308",
  service_area: "Pekanbaru dan sekitarnya",
  about: "",
  announcement: "",
  orders_open: false,
};

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
