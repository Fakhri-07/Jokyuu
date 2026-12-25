"use client";

import { addPayment, updateOrder } from "@/app/actions/admin";
import { ActionForm, Select, TextArea, TextField } from "@/components/form";
import { PAYMENT_METHODS, STATUSES, type OrderDetail } from "@/lib/types";

export function OrderUpdateForm({ order: o }: { order: Pick<OrderDetail, "id" | "status" | "final_price" | "admin_notes"> }) {
  return (
    <ActionForm action={updateOrder} submit="Simpan perubahan" className="space-y-5">
      {(e) => (
        <>
          <input type="hidden" name="id" value={o.id} />
          <Select label="Status pengerjaan" name="status" defaultValue={o.status} options={STATUSES} error={e.status} />
          <TextField label="Harga akhir (Rp)" name="final_price" inputMode="numeric" defaultValue={o.final_price ?? ""} error={e.final_price}
            hint="Isi sendiri setelah memeriksa pesanan. Angka saja, misalnya 25000. Kosongkan kalau belum ditentukan." />
          <TextArea label="Catatan admin" name="admin_notes" defaultValue={o.admin_notes} error={e.admin_notes} hint="Tidak terlihat oleh pelanggan." />
        </>
      )}
    </ActionForm>
  );
}

export function PaymentForm({ orderId, today }: { orderId: string; today: string }) {
  return (
    <ActionForm action={addPayment} submit="Catat pembayaran" className="space-y-5">
      {(e) => (
        <>
          <input type="hidden" name="order_id" value={orderId} />
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Jumlah (Rp)" name="amount" inputMode="numeric" error={e.amount} />
            <Select label="Metode" name="method" options={PAYMENT_METHODS} error={e.method} />
            <TextField label="Tanggal" name="paid_at" type="date" defaultValue={today} error={e.paid_at} />
          </div>
          <TextField label="Catatan (opsional)" name="note" maxLength={200} error={e.note} />
        </>
      )}
    </ActionForm>
  );
}
