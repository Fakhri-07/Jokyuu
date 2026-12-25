"use client";

import { X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

/** Bantuan kecil di sudut kanan bawah. */
export function HelpMascot({ whatsappUrl }: { whatsappUrl: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    // Di HP, form pesanan butuh seluruh lebar layar, jadi tombol ini disembunyikan di sana.
    <div className={`fixed bottom-4 right-4 z-30 flex-col items-end gap-3 sm:bottom-6 sm:right-6 ${path === "/pesan" ? "hidden lg:flex" : "flex"}`}>
      <AnimatePresence>
        {open && (
          <m.section id="bantuan" aria-label="Bantuan" initial={{ opacity: 0, y: 20, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }} className="w-72 origin-bottom-right rounded-3xl border-2 border-line bg-white p-5 shadow-lift">
            <p className="font-display text-lg font-extrabold">Halo! Mau dibantu apa hari ini?</p>
            <p className="mt-1 text-muted">Tanya harga atau ceritakan tugasmu, gratis kok.</p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-grape font-semibold text-white transition-colors hover:bg-ink">
              <WhatsAppIcon /> Chat WhatsApp
            </a>
            <Link href="/pesan" onClick={() => setOpen(false)} className="mt-1 block py-2.5 text-center font-semibold text-grape hover:underline">Isi form pesanan</Link>
          </m.section>
        )}
      </AnimatePresence>
      <m.button ref={button} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="bantuan" aria-label={open ? "Tutup bantuan" : "Buka bantuan"}
        whileHover={{ scale: 1.07, rotate: -4 }} whileTap={{ scale: 0.93 }} className="relative grid size-16 place-items-center overflow-hidden rounded-full border-[3px] border-white bg-soft shadow-lift">
        {open ? <X className="size-7 text-grape" aria-hidden /> : (
          <Image src="/images/mascots/mascot-thinking.png" alt="" width={484} height={454} sizes="104px" className="absolute left-[-13px] top-[2px] w-[104px] max-w-none" />
        )}
      </m.button>
    </div>
  );
}
