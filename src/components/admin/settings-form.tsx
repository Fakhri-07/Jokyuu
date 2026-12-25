"use client";

import { saveSettings } from "@/app/actions/admin";
import { ActionForm, Checkbox, TextArea, TextField } from "@/components/form";
import { displayPhone } from "@/lib/format";
import type { Settings } from "@/lib/types";

export function SettingsForm({ settings: s }: { settings: Settings }) {
  return (
    <ActionForm action={saveSettings} submit="Simpan pengaturan" className="max-w-2xl space-y-5">
      {(e) => (
        <>
          <Checkbox name="orders_open" label="Terima pesanan lewat website" defaultChecked={s.orders_open} />
          <TextField label="Pengumuman (opsional)" name="announcement" defaultValue={s.announcement} error={e.announcement} hint="Tampil di bagian paling atas website. Kosongkan untuk menyembunyikan." />
          <TextField label="Nama usaha" name="business_name" defaultValue={s.business_name} error={e.business_name} />
          <TextField label="Slogan" name="slogan" defaultValue={s.slogan} error={e.slogan} />
          <TextField label="Nomor WhatsApp admin" name="whatsapp" type="tel" defaultValue={displayPhone(s.whatsapp)} error={e.whatsapp} />
          <TextField label="Area layanan" name="service_area" defaultValue={s.service_area} error={e.service_area} />
          <TextArea label="Tentang usaha" name="about" rows={5} defaultValue={s.about} error={e.about} />
        </>
      )}
    </ActionForm>
  );
}
