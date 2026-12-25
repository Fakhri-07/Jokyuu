"use client";

import { primaryButton } from "@/components/form";

export default function SiteError() {
  return (
    <div role="alert" className="wrap py-24">
      <h1 className="title">Halaman gagal dimuat</h1>
      <p className="mb-6 mt-3 text-muted">Coba muat ulang sebentar lagi.</p>
      <button onClick={() => window.location.reload()} className={primaryButton}>Muat ulang</button>
    </div>
  );
}
