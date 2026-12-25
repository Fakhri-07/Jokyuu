import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c, Onest } from "next/font/google";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import { Toaster } from "@/components/toast";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const rounded = M_PLUS_Rounded_1c({ variable: "--font-rounded", weight: ["700", "800"], subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.business_name} | ${s.slogan}`;
  const description =
    "Bantuan makalah, pengetikan, PowerPoint, rangkuman, desain, dan tulis tangan khusus Pekanbaru untuk mahasiswa dan pelajar.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${s.business_name}` },
    description,
    openGraph: { type: "website", locale: "id_ID", siteName: s.business_name, title, description },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#fffbf6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${onest.variable} ${rounded.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}<Toaster /></body>
    </html>
  );
}
