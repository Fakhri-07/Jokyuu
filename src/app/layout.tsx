import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });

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

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${onest.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
