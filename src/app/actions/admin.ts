"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { invalid, type ActionState } from "@/lib/action-state";
import { requireAdmin } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";
import { ORDER_FILES } from "@/lib/order-files";
import { sessionClient } from "@/lib/supabase/server";
import { CATEGORIES, PAYMENT_METHODS, PRICE_TYPES, STATUSES } from "@/lib/types";

const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
const id = z.uuid("Data tidak dikenali.");
const checkbox = z.preprocess((v) => v === "on", z.boolean());
const money = (label: string) =>
  z.string().trim().regex(/^\d{1,9}$/, `${label} harus angka tanpa titik.`).transform(Number)
    .refine((n) => n <= 100_000_000, `${label} terlalu besar.`);
const optionalMoney = (label: string) =>
  z.string().trim().transform((v, ctx) => {
    if (v === "") return null;
    const parsed = money(label).safeParse(v);
    if (parsed.success) return parsed.data;
    ctx.addIssue({ code: "custom", message: parsed.error.issues[0].message });
    return z.NEVER;
  });
const text = (max: number, min = 0, message = "Wajib diisi.") =>
  z.string().trim().min(min, message).max(max, `Maksimal ${max} karakter.`);

const done = (message: string): ActionState => ({ ok: true, message });
function failed(what: string, error: { message: string; code?: string }): ActionState {
  console.error(`${what} gagal:`, error.message);
  if (error.code === "23505") return { ok: false, message: "Nama itu sudah dipakai layanan lain." };
  return { ok: false, message: `${what} gagal disimpan. Coba lagi.` };
}

export async function login(_prev: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await sessionClient();
  if (!supabase) return { ok: false, message: "Database belum disambungkan. Isi .env.local lebih dulu." };
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    const wrong = error.code === "invalid_credentials" || error.status === 400;
    return { ok: false, message: wrong ? "Email atau password salah." : "Belum bisa masuk. Coba lagi sebentar lagi." };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, message: "Akun ini belum terdaftar sebagai admin." };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await sessionClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

const orderSchema = z.object({
  id,
  status: z.enum(keys(STATUSES)),
  final_price: optionalMoney("Harga akhir"),
  admin_notes: text(2000),
});

export async function updateOrder(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = orderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { id, ...values } = parsed.data;
  const { error } = await supabase.from("orders").update(values).eq("id", id).select("id").single();
  if (error) return failed("Pesanan", error);
  refresh();
  return done("Pesanan diperbarui.");
}

export async function deleteOrder(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const orderId = String(form.get("id"));
  if (!z.uuid().safeParse(orderId).success) return { ok: false, message: "Data tidak dikenali." };
  // File dihapus lebih dulu supaya tidak ada data pelanggan yang tertinggal tanpa pesanan.
  const bucket = supabase.storage.from(ORDER_FILES);
  const { data: files, error: listError } = await bucket.list(orderId);
  if (listError) return failed("Penghapusan", listError);
  if (files.length > 0) {
    const { error: fileError } = await bucket.remove(files.map((f) => `${orderId}/${f.name}`));
    if (fileError) return failed("Penghapusan", fileError);
  }
  const { error } = await supabase.from("orders").delete().eq("id", orderId).select("id").single();
  if (error) return failed("Penghapusan", error);
  redirect("/admin/pesanan");
}

const paymentSchema = z.object({
  order_id: id,
  amount: money("Jumlah").refine((n) => n > 0, "Jumlah harus lebih dari 0."),
  method: z.enum(keys(PAYMENT_METHODS)),
  paid_at: z.iso.date("Pilih tanggal bayar."),
  note: text(200),
});

export async function addPayment(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = paymentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { error } = await supabase.from("payments").insert(parsed.data);
  if (error) return failed("Pembayaran", error);
  refresh();
  return done("Pembayaran dicatat.");
}

export async function deletePayment(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("payments").delete().eq("id", String(form.get("id"))).select("id").single();
  if (error) return failed("Penghapusan", error);
  refresh();
  return done("Pembayaran dihapus.");
}

const serviceSchema = z
  .object({
    id: z.union([z.literal("").transform(() => null), id]),
    name: text(80, 2, "Nama minimal 2 karakter."),
    category: z.enum(keys(CATEGORIES)),
    description: text(300),
    note: text(200),
    price_type: z.enum(keys(PRICE_TYPES)),
    price_min: optionalMoney("Harga"),
    price_max: optionalMoney("Harga maksimum"),
    unit: text(20),
    per_unit: checkbox,
    pekanbaru_only: checkbox,
    is_active: checkbox,
    sort_order: z.coerce.number({ error: "Urutan harus angka." }).int("Urutan harus bilangan bulat.").min(0).max(9999),
  })
  .superRefine((s, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (s.price_type !== "custom" && s.price_min === null) issue("price_min", "Isi harganya.");
    if (s.price_type === "range" && s.price_max === null) issue("price_max", "Isi harga maksimumnya.");
    if (s.price_type === "range" && s.price_max !== null && s.price_max < (s.price_min ?? 0))
      issue("price_max", "Harga maksimum harus lebih besar dari harga awal.");
    if (s.per_unit && !s.unit) issue("unit", "Isi satuannya, misalnya halaman.");
  });

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export async function saveService(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  // Checkbox yang tidak dicentang tidak ikut terkirim, jadi disebut eksplisit.
  const parsed = serviceSchema.safeParse({
    ...Object.fromEntries(form),
    per_unit: form.get("per_unit"),
    pekanbaru_only: form.get("pekanbaru_only"),
    is_active: form.get("is_active"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const { id, ...s } = parsed.data;
  const values = {
    ...s,
    price_min: s.price_type === "custom" ? null : s.price_min,
    price_max: s.price_type === "range" ? s.price_max : null,
  };
  const { error } = id
    ? await supabase.from("services").update(values).eq("id", id).select("id").single()
    : await supabase.from("services").insert({ ...values, slug: slugify(s.name) });
  if (error) return failed("Layanan", error);
  updateTag("services");
  return done(id ? "Layanan diperbarui." : "Layanan ditambahkan.");
}

export async function deleteService(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("services").delete().eq("id", String(form.get("id"))).select("id").single();
  if (error) return failed("Penghapusan", error);
  updateTag("services");
  return done("Layanan dihapus.");
}

const testimonialSchema = z.object({
  id: z.union([z.literal("").transform(() => null), id]),
  name: text(80, 2, "Nama minimal 2 karakter."),
  role: text(80),
  content: text(600, 5, "Ulasan minimal 5 karakter."),
  rating: z.coerce.number().int().min(1).max(5),
  is_published: checkbox,
});

export async function saveTestimonial(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = testimonialSchema.safeParse({ ...Object.fromEntries(form), is_published: form.get("is_published") });
  if (!parsed.success) return invalid(parsed.error);
  const { id, ...values } = parsed.data;
  const { error } = id
    ? await supabase.from("testimonials").update(values).eq("id", id).select("id").single()
    : await supabase.from("testimonials").insert(values);
  if (error) return failed("Ulasan", error);
  updateTag("testimonials");
  return done(id ? "Ulasan diperbarui." : "Ulasan ditambahkan.");
}

export async function deleteTestimonial(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("testimonials").delete().eq("id", String(form.get("id"))).select("id").single();
  if (error) return failed("Penghapusan", error);
  updateTag("testimonials");
  return done("Ulasan dihapus.");
}

const settingsSchema = z.object({
  business_name: text(60, 2, "Nama usaha minimal 2 karakter."),
  slogan: text(120, 2, "Slogan minimal 2 karakter."),
  whatsapp: z.string().transform((v, ctx) => {
    const phone = normalizePhone(v);
    if (!phone) ctx.addIssue({ code: "custom", message: "Nomor WhatsApp tidak valid." });
    return phone ?? "";
  }),
  service_area: text(120, 2),
  about: text(1000, 10, "Minimal 10 karakter."),
  announcement: text(160),
  orders_open: checkbox,
});

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = settingsSchema.safeParse({ ...Object.fromEntries(form), orders_open: form.get("orders_open") });
  if (!parsed.success) return invalid(parsed.error);
  const { error } = await supabase.from("site_settings").update(parsed.data).eq("id", true).select("id").single();
  if (error) return failed("Pengaturan", error);
  updateTag("settings");
  return done("Pengaturan disimpan.");
}
