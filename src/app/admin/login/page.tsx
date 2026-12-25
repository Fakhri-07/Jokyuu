import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function Page() {
  return (
    <main className="wrap grid flex-1 place-items-center py-10">
      <div className="w-full max-w-md">
        <Mascot expression="working" size="sm" message="Semangat kerjanya, Admin!" className="mx-auto" preload />
        <div className="surface p-7">
          <h1 className="mb-6 text-3xl font-medium">Masuk admin</h1>
          <LoginForm />
        </div>
        <Link href="/" className="mt-5 inline-block py-2 text-muted hover:text-ink">Kembali ke website</Link>
      </div>
    </main>
  );
}
