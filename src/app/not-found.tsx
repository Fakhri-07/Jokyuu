import type { Metadata } from "next";
import { SleepyCat } from "@/components/art";
import { PillLink } from "@/components/pill";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="wrap grid flex-1 place-items-center py-12 text-center">
      <div>
        <SleepyCat className="mx-auto w-72" />
        <h1 className="title mt-6">Halamannya nggak ada</h1>
        <p className="mb-7 mt-3 text-mist">Mungkin tautannya salah atau halamannya sudah dipindah.</p>
        <PillLink href="/">Ke beranda</PillLink>
      </div>
    </main>
  );
}
