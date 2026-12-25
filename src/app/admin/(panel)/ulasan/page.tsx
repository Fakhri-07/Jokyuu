import type { Metadata } from "next";
import { deleteTestimonial } from "@/app/actions/admin";
import { Row } from "@/components/admin/row";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { DeleteButton } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import type { Testimonial } from "@/lib/types";

export const metadata: Metadata = { title: "Ulasan" };

export default async function Page() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const list = data as Testimonial[];

  return (
    <>
      <h1 className="text-4xl font-medium">Ulasan</h1>
      <p className="mt-2 text-mist">Masukkan ulasan asli dari pelanggan, sebaiknya dengan izin mereka. Bagian ulasan di beranda muncul setelah ada yang ditampilkan.</p>
      {list.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-line">
          {list.map((t) => (
            <Row key={t.id} title={t.name} meta={<>{t.rating}/5, {t.is_published ? "tampil" : "draf"}</>}>
              <TestimonialForm testimonial={t} />
              <DeleteButton action={deleteTestimonial} id={t.id} label="Hapus ulasan" confirm={`Hapus ulasan dari ${t.name}?`} />
            </Row>
          ))}
        </div>
      )}
      <section className="mt-8 rounded-3xl border border-dashed border-line p-6">
        <h2 className="mb-5 text-xl font-medium">Tambah ulasan</h2>
        <TestimonialForm key={list.length} />
      </section>
    </>
  );
}
