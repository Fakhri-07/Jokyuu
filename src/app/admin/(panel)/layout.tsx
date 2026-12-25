import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/admin";
import { AdminNav } from "@/components/admin/nav";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 content-start gap-6 px-4 py-5 md:px-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:py-8">
      <aside className="min-w-0 lg:sticky lg:top-8 lg:self-start">
        <div className="mb-3 flex items-center justify-between lg:mb-6 lg:block">
          <Link href="/" className="font-display text-xl font-bold uppercase tracking-wide">Jokyuu.Tugas</Link>
          <form action={logout} className="lg:hidden"><button className="min-h-11 px-2 text-mist hover:text-cream">Keluar</button></form>
        </div>
        <Suspense><AdminNav /></Suspense>
        <form action={logout} className="mt-6 hidden lg:block"><button className="min-h-11 px-4 text-mist hover:text-cream">Keluar</button></form>
      </aside>
      <main className="min-w-0 pb-16">{children}</main>
    </div>
  );
}
