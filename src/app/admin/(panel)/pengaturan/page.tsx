import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth";
import type { Settings } from "@/lib/types";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function Page() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").single();
  if (error) throw new Error(error.message);
  return (
    <>
      <h1 className="mb-6 text-4xl font-medium">Pengaturan</h1>
      <SettingsForm settings={data as Settings} />
    </>
  );
}
