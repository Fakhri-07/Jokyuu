import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/** Klien tanpa sesi: hanya punya hak akses pengunjung (role anon). */
export function publicClient() {
  if (!supabaseEnv) return null;
  return createClient(supabaseEnv.url, supabaseEnv.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Penyimpanan sementara diatur "use cache" di data.ts. Tanpa ini, jawaban Supabase juga disimpan
    // terpisah dan terbawa ke build berikutnya, sehingga layanan baru terlambat muncul.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
