"use client";

import { primaryButton } from "@/components/form";

export default function PanelError() {
  return (
    <div role="alert" className="rounded-3xl border border-dashed border-line p-8">
      <h1 className="text-2xl">Data gagal dimuat</h1>
      <p className="mt-2 text-muted">Periksa koneksi internet, lalu coba lagi. Kalau proyek Supabase sedang dijeda, aktifkan dulu dari dashboard Supabase.</p>
      <button onClick={() => window.location.reload()} className={`mt-5 ${primaryButton}`}>Muat ulang</button>
    </div>
  );
}
