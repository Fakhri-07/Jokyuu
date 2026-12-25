import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionClient } from "./supabase/server";

/** Wajib dipanggil di setiap halaman dan server action admin. */
export const requireAdmin = cache(async () => {
  // Pemeriksaan sesi membaca jam, jadi harus dijalankan saat ada permintaan.
  await io();
  const supabase = await sessionClient();
  if (!supabase) redirect("/admin/login");
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");
  return { supabase, email: data.user.email ?? "" };
});
