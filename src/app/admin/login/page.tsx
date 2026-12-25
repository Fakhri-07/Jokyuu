import type { Metadata } from "next";
import Link from "next/link";
import { SleepyCat } from "@/components/art";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function Page() {
  return (
    <main className="wrap grid flex-1 place-items-center py-10">
      <div className="w-full max-w-md">
        <SleepyCat className="mx-auto -mb-3 w-56" />
        <div className="rounded-3xl border border-line bg-card p-7">
          <h1 className="mb-6 text-3xl font-medium">Masuk admin</h1>
          <LoginForm />
        </div>
        <Link href="/" className="mt-5 inline-block py-2 text-mist hover:text-cream">Kembali ke website</Link>
      </div>
    </main>
  );
}
