/** Dekorasi kecil dari character sheet: bintang, hati, pensil, kertas. */
type P = { className?: string };

export const Star = ({ className }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden><path d="M20 3c1.500 0 2.200 1 3 2.700l3.200 7 7.600 1c3 .4 3.900 3 1.800 5l-5.500 5.300 1.300 7.600c.5 3-1.700 4.500-4.300 3.100L20 31l-7.100 3.700c-2.600 1.400-4.800-.1-4.300-3.100l1.300-7.600-5.500-5.300c-2.100-2-1.200-4.600 1.800-5l7.600-1 3.200-7C17.800 4 18.500 3 20 3Z" fill="currentColor" /></svg>
);
export const Heart = ({ className }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden><path d="M20 35C8 27 3 20 4 13 5 6 14 4 20 12 26 4 35 6 36 13c1 7-4 14-16 22Z" fill="currentColor" /></svg>
);
export const Pencil = ({ className }: P) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden strokeLinejoin="round" stroke="#33204c" strokeWidth="3.500">
    <path d="m12 68 5-19L55 11c3-3 8-3 11 0l3 3c3 3 3 8 0 11L31 63Z" fill="#dfcff8" /><path d="m12 68 5-19 14 14Z" fill="#fffbf6" /><path d="m48 18 14 14" fill="none" /><path d="m55 11 14 14c3-3 3-8 0-11l-3-3c-3-3-8-3-11 0Z" fill="#f8bfd2" /><path d="m12 68 2-7 5 5Z" fill="#33204c" />
  </svg>
);
export const Paper = ({ className }: P) => (
  <svg viewBox="0 0 80 92" className={className} aria-hidden strokeLinejoin="round" strokeLinecap="round" stroke="#33204c" strokeWidth="3.500">
    <path d="M10 6h40l20 20v54c0 3-3 6-6 6H10c-3 0-6-3-6-6V12c0-3 3-6 6-6Z" fill="#fff" /><path d="M50 6v14c0 3 3 6 6 6h14Z" fill="#dfcff8" /><path d="M18 42h38M18 55h38M18 68h22" stroke="#b496e6" fill="none" />
  </svg>
);
export const Squiggle = ({ className }: P) => (
  <svg viewBox="0 0 300 16" preserveAspectRatio="none" className={className} aria-hidden fill="none"><path d="M4 11C50 3 90 4 140 8s100 4 156-3" stroke="currentColor" strokeWidth="7" strokeLinecap="round" /></svg>
);
