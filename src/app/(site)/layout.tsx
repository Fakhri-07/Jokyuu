import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <>
      <a href="#isi" className="sr-only z-50 rounded-full bg-cream px-5 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke isi
      </a>
      {settings.announcement && (
        <p className="bg-lilac px-4 py-2 text-center text-sm font-medium text-ink">{settings.announcement}</p>
      )}
      <Header name={settings.business_name} />
      <main id="isi" className="flex-1 overflow-x-clip">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
