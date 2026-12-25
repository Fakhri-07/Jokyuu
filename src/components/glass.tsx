import Image from "next/image";

const RINGS = {
  besar: [800, 800],
  sedang: [500, 500],
  kecil: [280, 280],
  kapsul: [500, 500],
  cincin: [900, 500],
} as const;

/** Objek kaca 3D dekoratif. Ukuran dan posisinya diatur lewat className. */
export function Glass({ shape, className = "", sizes, preload }: { shape: keyof typeof RINGS; className?: string; sizes: string; preload?: boolean }) {
  const [width, height] = RINGS[shape];
  return (
    <Image src={`/kaca-${shape}.webp`} alt="" width={width} height={height} sizes={sizes} preload={preload}
      className={`pointer-events-none select-none ${className}`} />
  );
}
