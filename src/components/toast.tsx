"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { MotionProvider } from "@/components/motion-provider";

type Toast = { id: number; ok: boolean; message: string };
const EVENT = "jokyuu:toast";

export function toast(message: string, ok: boolean) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, ok } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    let id = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const show = (e: Event) => {
      const item = { id: ++id, ...(e as CustomEvent<Omit<Toast, "id">>).detail };
      setItems((list) => [...list.slice(-2), item]);
      timers.add(setTimeout(() => setItems((list) => list.filter((t) => t.id !== item.id)), 4500));
    };
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <MotionProvider>
      <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-60 flex flex-col items-center gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <m.p key={t.id} initial={{ opacity: 0, y: -24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}
              className={`flex max-w-md items-center gap-2.5 rounded-full border-2 bg-white px-5 py-3 font-semibold shadow-lift ${t.ok ? "border-[#9fd3b0] text-leaf" : "border-pink text-rose"}`}>
              {t.ok ? <CircleCheck className="size-5 shrink-0" aria-hidden /> : <CircleAlert className="size-5 shrink-0" aria-hidden />}
              {t.message}
            </m.p>
          ))}
        </AnimatePresence>
      </div>
    </MotionProvider>
  );
}
