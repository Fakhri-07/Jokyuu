"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useRef } from "react";

const POSES = {
  welcome: { width: 444, height: 529, alt: "Maskot Jokyuu.Tugas menunjuk ke arahmu sambil membawa laptop", message: "Jokyuu.Tugas siap membantu!" },
  working: { width: 498, height: 461, alt: "Maskot Jokyuu.Tugas mengerjakan tugas di laptop", message: "Sedang mengerjakan tugas ya~" },
  happy: { width: 488, height: 480, alt: "Maskot Jokyuu.Tugas memeluk boneka kucing dengan bahagia", message: "Terima kasih sudah mempercayai kami!" },
  thinking: { width: 484, height: 454, alt: "Maskot Jokyuu.Tugas sedang berpikir", message: "Mau dibantu apa hari ini?" },
  sleepy: { width: 533, height: 366, alt: "Maskot Jokyuu.Tugas kelelahan di depan laptop", message: "Deadline lagi...? Tenang, ada Jokyuu.Tugas!" },
  cheering: { width: 541, height: 474, alt: "Maskot Jokyuu.Tugas mengangkat kedua tangan memberi semangat", message: "Semangat terus ya!" },
} as const;

export type Expression = keyof typeof POSES;

const SIZES = {
  xs: ["w-36", "144px"],
  sm: ["w-52", "208px"],
  md: ["w-64 sm:w-80", "(min-width: 640px) 320px, 256px"],
  lg: ["w-72 sm:w-96", "(min-width: 640px) 384px, 288px"],
  xl: ["w-[min(78vw,20rem)] lg:w-[27rem]", "(min-width: 1024px) 432px, 320px"],
} as const;

type Props = {
  expression: Expression;
  size?: keyof typeof SIZES;
  /** Sisi tempat balon teks condong. */
  side?: "left" | "right";
  /** true: pesan bawaan pose ini. string: pesan sendiri. */
  message?: string | boolean;
  float?: boolean;
  preload?: boolean;
  className?: string;
};

export function Mascot({ expression, size = "md", side = "right", message = false, float = false, preload, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Hanya maskot yang sedang terlihat yang melayang, jadi tidak semuanya bergerak bersamaan.
  const visible = useInView(ref, { amount: 0.4 });
  const pose = POSES[expression];
  const [width, sizes] = SIZES[size];
  const text = message === true ? pose.message : message;

  return (
    <div ref={ref} className={`relative w-fit ${className}`}>
      {text && (
        <m.p key={text} initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.25 }}
          className={`relative z-10 mb-3 w-fit max-w-60 rounded-3xl border-2 border-lilac bg-white px-4 py-2.5 text-center font-display font-bold leading-snug text-grape ${side === "right" ? "ml-auto origin-bottom-left" : "mr-auto origin-bottom-right"}`}>
          {text}
          <span aria-hidden className={`absolute -bottom-[9px] size-4 rotate-45 border-b-2 border-r-2 border-lilac bg-white ${side === "right" ? "left-8" : "right-8"}`} />
        </m.p>
      )}
      <m.div key={expression} initial={{ opacity: 0, y: 24, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }}
        whileHover={{ rotate: side === "right" ? 2.5 : -2.5, scale: 1.03 }} whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}>
        <Image src={`/images/mascots/mascot-${expression}.png`} alt={pose.alt} width={pose.width} height={pose.height} sizes={sizes} preload={preload}
          className={`h-auto max-w-full select-none ${width} ${float && visible ? "animate-float" : ""}`} />
      </m.div>
    </div>
  );
}
