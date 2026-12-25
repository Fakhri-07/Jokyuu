"use client";

import { saveService } from "@/app/actions/admin";
import { ActionForm, Checkbox, Select, TextField } from "@/components/form";
import { CATEGORIES, PRICE_TYPES, type Service } from "@/lib/types";

export function ServiceForm({ service: s, nextOrder = 0 }: { service?: Service; nextOrder?: number }) {
  return (
    <ActionForm action={saveService} submit={s ? "Simpan" : "Tambah layanan"} className="space-y-5">
      {(e) => (
        <>
          <input type="hidden" name="id" value={s?.id ?? ""} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Nama layanan" name="name" defaultValue={s?.name} error={e.name} />
            <Select label="Kategori" name="category" defaultValue={s?.category} options={CATEGORIES} error={e.category} />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Select label="Jenis harga" name="price_type" defaultValue={s?.price_type} options={PRICE_TYPES} error={e.price_type} />
            <TextField label="Harga (Rp)" name="price_min" inputMode="numeric" defaultValue={s?.price_min ?? ""} error={e.price_min} hint="Angka saja. 0 berarti gratis." />
            <TextField label="Harga maksimum (Rp)" name="price_max" inputMode="numeric" defaultValue={s?.price_max ?? ""} error={e.price_max} hint="Hanya untuk rentang harga." />
          </div>
          <TextField label="Deskripsi singkat" name="description" defaultValue={s?.description} error={e.description} />
          <TextField label="Catatan harga (opsional)" name="note" defaultValue={s?.note} error={e.note} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Satuan" name="unit" defaultValue={s?.unit} error={e.unit} hint="Misalnya halaman atau slide." />
            <TextField label="Urutan tampil" name="sort_order" type="number" min={0} defaultValue={s?.sort_order ?? nextOrder} error={e.sort_order} hint="Angka kecil tampil lebih dulu." />
          </div>
          <div className="flex flex-wrap gap-x-8">
            <Checkbox name="per_unit" label="Tanyakan jumlahnya di form pesanan" defaultChecked={s?.per_unit} />
            <Checkbox name="pekanbaru_only" label="Khusus Pekanbaru" defaultChecked={s?.pekanbaru_only} />
            <Checkbox name="is_active" label="Tampil di website" defaultChecked={s?.is_active ?? true} />
          </div>
        </>
      )}
    </ActionForm>
  );
}
