import type { Metadata } from "next";
import { deleteService } from "@/app/actions/admin";
import { Row } from "@/components/admin/row";
import { ServiceForm } from "@/components/admin/service-form";
import { DeleteButton } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { priceLabel } from "@/lib/format";
import { CATEGORIES, type Category, type Service } from "@/lib/types";

export const metadata: Metadata = { title: "Layanan & harga" };

export default async function Page() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("services").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  const services = data as Service[];

  return (
    <>
      <h1 className="text-4xl font-medium">Layanan &amp; harga</h1>
      <p className="mt-2 text-mist">Perubahan langsung tampil di website. Pesanan lama tetap memakai harga saat dipesan.</p>
      {(Object.keys(CATEGORIES) as Category[]).map((category) => {
        const items = services.filter((s) => s.category === category);
        return items.length === 0 ? null : (
          <section key={category} className="mt-8">
            <h2 className="mb-3 text-xl font-medium">{CATEGORIES[category]}</h2>
            <div className="overflow-hidden rounded-3xl border border-line">
              {items.map((s) => (
                <Row key={s.id} title={<>{s.name}{!s.is_active && <span className="ml-2 text-sm font-normal text-rose">Disembunyikan</span>}</>}
                  meta={<>{priceLabel(s)}{s.per_unit && ` /${s.unit}`}</>}>
                  <ServiceForm service={s} />
                  <DeleteButton action={deleteService} id={s.id} label="Hapus layanan" confirm={`Hapus layanan "${s.name}"? Untuk sementara, cukup hilangkan centang "Tampil di website".`} />
                </Row>
              ))}
            </div>
          </section>
        );
      })}
      <section className="mt-10 rounded-3xl border border-dashed border-line p-6">
        <h2 className="mb-5 text-xl font-medium">Tambah layanan baru</h2>
        <ServiceForm key={services.length} nextOrder={Math.max(0, ...services.map((s) => s.sort_order)) + 10} />
      </section>
    </>
  );
}
