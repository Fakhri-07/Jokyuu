"use client";

import { saveTestimonial } from "@/app/actions/admin";
import { ActionForm, Checkbox, Select, TextArea, TextField } from "@/components/form";
import type { Testimonial } from "@/lib/types";

const RATINGS = { 1: "1 bintang", 2: "2 bintang", 3: "3 bintang", 4: "4 bintang", 5: "5 bintang" };

export function TestimonialForm({ testimonial: t }: { testimonial?: Testimonial }) {
  return (
    <ActionForm action={saveTestimonial} submit={t ? "Simpan" : "Tambah ulasan"} className="space-y-5">
      {(e) => (
        <>
          <input type="hidden" name="id" value={t?.id ?? ""} />
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Nama" name="name" defaultValue={t?.name} error={e.name} />
            <TextField label="Keterangan (opsional)" name="role" defaultValue={t?.role} error={e.role} placeholder="Misalnya: mahasiswa" />
            <Select label="Nilai" name="rating" defaultValue={t?.rating ?? 5} options={RATINGS} error={e.rating} />
          </div>
          <TextArea label="Isi ulasan" name="content" defaultValue={t?.content} error={e.content} />
          <Checkbox name="is_published" label="Tampilkan di website" defaultChecked={t?.is_published ?? false} />
        </>
      )}
    </ActionForm>
  );
}
