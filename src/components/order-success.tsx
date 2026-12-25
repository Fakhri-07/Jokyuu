"use client";

import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
import { Heart, Star } from "@/components/deco";
import { Mascot } from "@/components/mascot";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

const BURST = [
  [-150, -70, Star, "text-star"], [-105, -140, Heart, "text-pink"], [-30, -170, Star, "text-lilac"],
  [55, -165, Heart, "text-pink"], [125, -125, Star, "text-star"], [160, -55, Heart, "text-lilac"],
] as const;

export function OrderSuccess({ code, whatsappUrl, failedFiles = [] }: { code: string; whatsappUrl: string; failedFiles?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);

  return (
    <div ref={ref} tabIndex={-1} className="surface mx-auto max-w-2xl scroll-mt-24 px-6 py-9 text-center outline-none md:px-10">
      <div className="relative mx-auto w-fit">
        {BURST.map(([x, y, Shape, color], i) => (
          <m.span key={i} aria-hidden className={`absolute left-1/2 top-1/2 w-6 ${color}`} initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x, y, scale: [0, 1.25, 1], rotate: x / 6 }} transition={{ duration: 0.8, delay: 0.25 + i * 0.05, ease: "easeOut" }}>
            <Shape className="w-full" />
          </m.span>
        ))}
        <Mascot expression="happy" message size="sm" />
      </div>
      <h2 className="mt-4 text-3xl">Pesanan kamu berhasil dikirim!</h2>
      <p className="mx-auto mt-2 max-w-[46ch] text-muted">Silakan tunggu konfirmasi dari admin Jokyuu.Tugas melalui WhatsApp untuk informasi harga akhir dan pengerjaan.</p>
      <dl className="my-7 rounded-3xl bg-lav p-5">
        <dt className="text-sm text-muted">Nomor pesanan</dt><dd className="font-display text-2xl font-extrabold">{code}</dd>
      </dl>
      {failedFiles.length > 0 && (
        <p role="alert" className="mb-7 rounded-2xl bg-blush px-4 py-3 font-medium text-rose">
          File ini belum terunggah: {failedFiles.join(", ")}. Pesananmu tetap tersimpan, jadi kirim filenya lewat WhatsApp saja, ya.
        </p>
      )}
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-13 items-center gap-2 rounded-full bg-grape px-7 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-ink">
        <WhatsAppIcon /> Chat admin di WhatsApp
      </a>
    </div>
  );
}
