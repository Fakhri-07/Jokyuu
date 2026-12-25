"use server";

import { z } from "zod";
import { invalid, type ActionState } from "@/lib/action-state";
import { getServices, getSettings } from "@/lib/data";
import { formatDate, normalizePhone, waLink } from "@/lib/format";
import { detailKey, missingDetails } from "@/lib/order-details";
import { publicClient } from "@/lib/supabase/public";

export type OrderState =
  | ActionState
  | { ok: true; message: string; id: string; code: string; whatsappUrl: string; failedFiles?: string[] };

const schema = z.object({
  name: z.string().trim().min(2, "Isi nama kamu.").max(80, "Nama maksimal 80 karakter."),
  institution: z.string().trim().min(2, "Isi universitas atau sekolahmu.").max(120, "Maksimal 120 karakter."),
  whatsapp: z.string().transform((v, ctx) => {
    const phone = normalizePhone(v);
    if (!phone) ctx.addIssue({ code: "custom", message: "Nomor belum benar. Contoh: 0812 3456 7890." });
    return phone ?? "";
  }),
  items: z
    .array(z.object({
      service_id: z.string(),
      name: z.string(),
      quantity: z.number({ error: "Isi jumlah halaman atau slide." }).int("Jumlah harus bilangan bulat.")
        .min(1, "Jumlah minimal 1.").max(1000, "Jumlah maksimal 1000.").nullable(),
      details: z.record(z.string(), z.string().trim().max(200)),
    }), { error: "Pilih minimal satu layanan." })
    .min(1, "Pilih minimal satu layanan."),
  description: z.string().trim().min(10, "Ceritakan tugasnya, minimal 10 karakter.").max(2000, "Maksimal 2000 karakter."),
  deadline: z.iso.date("Pilih tanggal deadline."),
  notes: z.string().trim().max(1000, "Maksimal 1000 karakter."),
  pekanbaru: z.boolean(),
});

function parseItems(raw: FormDataEntryValue | null) {
  try {
    return JSON.parse(String(raw));
  } catch {
    return null;
  }
}

export async function submitOrder(_prev: OrderState, form: FormData): Promise<OrderState> {
  // Kolom jebakan: tak terlihat manusia, hanya diisi bot.
  if (form.get("website")) return { ok: false, message: "Pesanan tidak dapat diproses." };

  const text = (key: string) => String(form.get(key) ?? "");
  const parsed = schema.safeParse({
    name: text("name"),
    institution: text("institution"),
    whatsapp: text("whatsapp"),
    items: parseItems(form.get("items")),
    description: text("description"),
    deadline: text("deadline"),
    notes: text("notes"),
    pekanbaru: form.get("pekanbaru") === "on",
  });
  // Diperiksa bersama isian lain, supaya semua yang kurang ditandai sekaligus.
  const services = await getServices();
  const details = Object.fromEntries(
    missingDetails(parsed.success ? parsed.data.items : parseItems(form.get("items")), services).map(({ service, field }) => [detailKey(service, field), `${field.label} wajib diisi.`]),
  );
  if (!parsed.success || Object.keys(details).length > 0) {
    const state = parsed.success ? { ok: false, message: "Periksa lagi isian yang ditandai." } : invalid(parsed.error);
    return { ...state, errors: { ...state.errors, ...details } };
  }
  const o = parsed.data;

  const supabase = publicClient();
  if (!supabase) return { ok: false, message: "Form belum tersambung ke database. Hubungi kami lewat WhatsApp dulu, ya." };

  const { data, error } = await supabase.rpc("create_order", {
    p_name: o.name,
    p_whatsapp: o.whatsapp,
    p_items: o.items.map(({ service_id, quantity, details }) => ({ service_id, quantity, details })),
    p_description: o.description,
    p_deadline: o.deadline,
    p_notes: o.notes,
    p_pekanbaru: o.pekanbaru,
    p_institution: o.institution,
  });
  if (error) {
    if (error.message.startsWith("ORDER:")) return { ok: false, message: error.message.slice(6) };
    console.error("create_order gagal:", error.message);
    return { ok: false, message: "Pesanan belum tersimpan karena gangguan sistem. Coba lagi atau hubungi kami lewat WhatsApp." };
  }

  const settings = await getSettings();
  return {
    ok: true,
    message: "Pesanan berhasil dikirim.",
    id: data.id,
    code: data.code,
    whatsappUrl: waLink(settings.whatsapp, [
      `Halo ${settings.business_name}, saya ${o.name}.`,
      `Saya sudah pesan lewat website dengan nomor pesanan *${data.code}*.`,
      "",
      `Layanan: ${o.items.map((i) => i.name).join(", ")}`,
      `Deadline: ${formatDate(o.deadline)}`,
    ].join("\n")),
  };
}
