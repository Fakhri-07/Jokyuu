import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { HelpMascot } from "@/components/help-mascot";
import { MotionProvider } from "@/components/motion-provider";
import { getSettings } from "@/lib/data";
import { waLink } from "@/lib/format";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <MotionProvider>
      <a href="#isi" className="sr-only z-50 rounded-full bg-grape px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke isi
      </a>
      {settings.announcement && (
        <p className="bg-grape px-4 py-2 text-center text-sm font-medium text-white">{settings.announcement}</p>
      )}
      <Header name={settings.business_name} />
      <main id="isi" className="flex-1 overflow-x-clip">{children}</main>
      <Footer settings={settings} />
      <HelpMascot whatsappUrl={waLink(settings.whatsapp, `Halo ${settings.business_name}, saya mau tanya soal tugas.`)} />
    </MotionProvider>
  );
}
