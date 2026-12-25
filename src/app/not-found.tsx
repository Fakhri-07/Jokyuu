import type { Metadata } from "next";
import { Mascot } from "@/components/mascot";
import { PillLink } from "@/components/pill";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="wrap grid flex-1 place-items-center py-12 text-center">
      <div>
        <Mascot expression="sleepy" size="md" message="Halamannya ikut hilang…" className="mx-auto" preload />
        <h1 className="title mt-6">Halamannya nggak ada</h1>
        <p className="mb-7 mt-3 text-muted">Mungkin tautannya salah atau halamannya sudah dipindah.</p>
        <PillLink href="/">Ke beranda</PillLink>
      </div>
    </main>
  );
}
