import { supabaseEnv } from "./supabase/env";

export const ORDER_FILES = "order-files";
export const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;

// Jenis file ditentukan dari akhiran nama, karena sebagian browser mengosongkannya.
// Harus sejalan dengan allowed_mime_types di migrasi database.
const TYPES: Record<string, string> = {
  pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", txt: "text/plain", zip: "application/zip",
  doc: "application/msword", ppt: "application/vnd.ms-powerpoint", xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
export const ACCEPT = Object.keys(TYPES).map((t) => `.${t}`).join(",");

const extension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

export function fileProblem({ name, size }: { name: string; size: number }) {
  if (!Object.hasOwn(TYPES, extension(name))) return `Jenis file "${name}" tidak didukung.`;
  if (size > MAX_SIZE) return `"${name}" lebih dari 10 MB. Kirim lewat WhatsApp saja, ya.`;
  if (size === 0) return `"${name}" kosong.`;
  return "";
}

/** "Tugas Akhir (1).pdf" → "1-Tugas_Akhir_1_.pdf". Nomor di depan mencegah nama kembar. */
export function storedName(name: string, index: number) {
  const ext = extension(name);
  const base = name.slice(0, -ext.length - 1).replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 60);
  return `${index + 1}-${base || "file"}.${ext}`;
}

/** Mengunggah dari browser ke bucket privat. Mengembalikan nama file yang gagal. */
export async function uploadOrderFiles(orderId: string, files: File[]) {
  const failed: string[] = [];
  for (const [i, file] of files.entries()) {
    try {
      if (!supabaseEnv) throw new Error("Supabase belum disambungkan");
      const response = await fetch(`${supabaseEnv.url}/storage/v1/object/${ORDER_FILES}/${orderId}/${storedName(file.name, i)}`, {
        method: "POST",
        headers: { apikey: supabaseEnv.key, "content-type": TYPES[extension(file.name)] },
        body: file,
      });
      if (!response.ok) throw new Error(await response.text());
    } catch (error) {
      console.error("Unggah file gagal:", error);
      failed.push(file.name);
    }
  }
  return failed;
}
