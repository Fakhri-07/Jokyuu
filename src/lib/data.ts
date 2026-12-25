import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_SETTINGS } from "./site";
import { publicClient } from "./supabase/public";
import type { Service, Settings, Testimonial } from "./types";

// Error sengaja dilempar: saat revalidasi gagal, Next.js tetap menyajikan versi
// terakhir yang berhasil, bukan menyimpan halaman kosong.

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("services");
  const { data, error } = (await publicClient()
    ?.from("services").select("*").eq("is_active", true).order("sort_order")) ?? {};
  if (error) throw new Error(`Gagal membaca layanan: ${error.message}`);
  return data ?? [];
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const { data, error } = (await publicClient()?.from("site_settings").select("*").single()) ?? {};
  if (error) throw new Error(`Gagal membaca pengaturan: ${error.message}`);
  return data ?? DEFAULT_SETTINGS;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");
  const { data, error } = (await publicClient()
    ?.from("testimonials").select("*").eq("is_published", true)
    .order("created_at", { ascending: false }).limit(9)) ?? {};
  if (error) throw new Error(`Gagal membaca ulasan: ${error.message}`);
  return data ?? [];
}
