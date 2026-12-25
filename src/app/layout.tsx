import type { Metadata, Viewport } from "next";
import { Gabarito, Onest, Patrick_Hand } from "next/font/google";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const patrick = Patrick_Hand({ variable: "--font-patrick", weight: "400", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.business_name} | ${s.slogan}`;
  const description =
    "Jasa tulis tangan khusus Pekanbaru, pengetikan Word, formatting dokumen, PowerPoint, rangkuman, dan desain sederhana untuk mahasiswa dan pelajar.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${s.business_name}` },
    description,
    openGraph: { type: "website", locale: "id_ID", siteName: s.business_name, title, description },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#150a22" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${gabarito.variable} ${onest.variable} ${patrick.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
