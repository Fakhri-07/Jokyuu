import Link from "next/link";
import { displayPhone, waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

const LINKS = [
  ["/layanan", "Layanan"], ["/harga", "Daftar harga"], ["/cara-pesan", "Cara pesan"],
  ["/tentang", "Tentang"], ["/faq", "FAQ"], ["/kontak", "Kontak"],
] as const;

export function Footer({ settings: s }: { settings: Settings }) {
  return (
    <footer className="mt-24 bg-dusk">
      <div className="wrap flex flex-col justify-between gap-8 py-12 md:flex-row md:items-end">
        <div>
          <p className="font-display text-2xl font-bold uppercase tracking-wide">{s.business_name}</p>
          <p className="mt-1 font-hand text-xl text-lilac">{s.slogan}</p>
          <p className="mt-4 text-mist">
            {s.service_area}<br />
            <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-cream underline decoration-line underline-offset-4 hover:decoration-lilac">
              WhatsApp {displayPhone(s.whatsapp)}
            </a>
          </p>
        </div>
        <nav aria-label="Kaki halaman" className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="py-2 text-mist hover:text-cream">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
