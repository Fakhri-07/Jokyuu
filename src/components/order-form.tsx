"use client";

import { Check } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitOrder } from "@/app/actions/order";
import { Checkbox, primaryButton, submitWith, TextArea, TextField } from "@/components/form";
import { outlineButton } from "@/components/pill";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { estimate, estimateLabel, priceLabel } from "@/lib/format";
import { CATEGORIES, type Service } from "@/lib/types";

export function OrderForm({ services, initialSlug, today }: { services: Service[]; initialSlug?: string; today: string }) {
  const [state, action, pending] = useActionState(submitOrder, null);
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    const initial = services.find((s) => s.slug === initialSlug);
    return initial ? { [initial.id]: "1" } : {};
  });
  const result = useRef<HTMLDivElement>(null);
  const errors = (state && "errors" in state && state.errors) || {};

  useEffect(() => {
    if (state) result.current?.focus();
  }, [state]);

  if (state && "code" in state) {
    return (
      <div ref={result} tabIndex={-1} className="mx-auto max-w-2xl rounded-3xl bg-cream p-7 text-ink outline-none md:p-10">
        <span className="grid size-12 place-items-center rounded-full bg-ink text-cream"><Check className="size-6" aria-hidden /></span>
        <h2 className="mt-5 text-3xl font-medium">Pesananmu sudah masuk!</h2>
        <p className="mt-2 text-ink/80">Tinggal satu langkah: kirim kode ini ke WhatsApp kami supaya pesananmu dikonfirmasi.</p>
        <dl className="my-7 grid gap-5 rounded-2xl border-2 border-dashed border-brand/50 p-5 sm:grid-cols-2">
          <div><dt className="text-sm text-ink/70">Kode pesanan</dt><dd className="font-display text-2xl font-semibold">{state.code}</dd></div>
          <div><dt className="text-sm text-ink/70">Estimasi biaya</dt><dd className="font-display text-2xl font-semibold">{state.estimate}</dd></div>
        </dl>
        <a href={state.whatsappUrl} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-cream transition-colors hover:bg-brand">
          <WhatsAppIcon /> Konfirmasi lewat WhatsApp
        </a>
      </div>
    );
  }

  const chosen = services.filter((s) => s.id in quantities);
  const total = estimate(chosen.map((s) => ({ ...s, quantity: Math.max(0, Number(quantities[s.id]) || 0) })));
  const items = chosen.map((s) => ({
    service_id: s.id,
    name: s.name,
    quantity: s.per_unit ? (quantities[s.id].trim() ? Number(quantities[s.id]) : null) : 1,
  }));
  const local = chosen.some((s) => s.pekanbaru_only);
  const toggle = (id: string) =>
    setQuantities((q) => {
      const next = { ...q };
      if (id in next) delete next[id];
      else next[id] = "1";
      return next;
    });

  return (
    <form onSubmit={submitWith(action)} noValidate className="grid items-start gap-8 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-8">
        <fieldset aria-describedby={errors.items ? "items-error" : undefined}>
          <legend className="mb-4 font-display text-2xl font-medium">Butuh bantuan apa?</legend>
          {errors.items && <p id="items-error" className="mb-3 text-rose">{errors.items}</p>}
          <div className="space-y-6">
            {Object.entries(CATEGORIES).map(([category, label]) => {
              const list = services.filter((s) => s.category === category);
              return list.length === 0 ? null : (
                <div key={category}>
                  <h3 className="mb-2 font-sans font-medium text-mist">{label}</h3>
                  <ul className="overflow-hidden rounded-2xl border border-line">
                    {list.map((s) => {
                      const active = s.id in quantities;
                      return (
                        <li key={s.id} className={`flex flex-wrap items-center gap-x-4 border-t border-line/60 px-4 first:border-0 ${active ? "bg-card" : ""}`}>
                          <label className="flex min-h-14 flex-1 items-center gap-3 py-2">
                            <input type="checkbox" checked={active} onChange={() => toggle(s.id)} className="size-5 shrink-0 accent-lilac" />
                            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4">
                              <span className="font-medium">{s.name}</span>
                              <span className="tabular-nums text-lilac">{priceLabel(s)}{s.per_unit && ` /${s.unit}`}</span>
                            </span>
                          </label>
                          {active && s.per_unit && (
                            <label className="mb-3 flex w-full items-center gap-3 pl-8 sm:mb-0 sm:w-auto sm:pl-0">
                              <span className="text-sm text-mist">Jumlah {s.unit}</span>
                              <input type="number" inputMode="numeric" min={1} max={1000} value={quantities[s.id]}
                                onChange={(e) => setQuantities((q) => ({ ...q, [s.id]: e.target.value }))}
                                className="field !min-h-11 !w-24 text-center tabular-nums" />
                            </label>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
          <input type="hidden" name="items" value={JSON.stringify(items)} />
        </fieldset>

        {local && (
          <div className="rounded-2xl bg-lime px-5 py-3 font-medium text-ink">
            <Checkbox name="pekanbaru" label="Saya berada di Pekanbaru (syarat layanan tulis tangan)" />
          </div>
        )}

        <fieldset className="space-y-5">
          <legend className="mb-4 font-display text-2xl font-medium">Ceritakan tugasnya</legend>
          <TextArea label="Deskripsi pekerjaan" name="description" rows={5} maxLength={2000} error={errors.description}
            placeholder="Contoh: ketik ulang catatan kuliah, font Times New Roman 12, spasi 1,5" />
          <TextField label="Deadline" name="deadline" type="date" min={today} error={errors.deadline} hint="Deadline mendadak dikenakan biaya tambahan." />
          <TextArea label="Catatan tambahan (opsional)" name="notes" rows={3} maxLength={1000} error={errors.notes} />
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl font-medium">Kontak kamu</legend>
          <TextField label="Nama" name="name" autoComplete="name" maxLength={80} error={errors.name} />
          <TextField label="Nomor WhatsApp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" error={errors.whatsapp} />
        </fieldset>
        <div aria-hidden className="absolute -left-[9999px]">
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </div>

      <aside className="rounded-3xl bg-cream p-6 text-ink lg:sticky lg:top-24 lg:col-span-4">
        <h2 className="text-xl font-medium">Estimasi biaya</h2>
        {chosen.length === 0 ? <p className="mt-3 text-ink/70">Pilih layanan untuk melihat estimasinya.</p> : (
          <>
            <ul className="mt-4 space-y-2">
              {chosen.map((s) => (
                <li key={s.id} className="flex justify-between gap-4">
                  <span>{s.name}{s.per_unit && ` × ${quantities[s.id] || 0}`}</span>
                  <span className="shrink-0 tabular-nums">{estimateLabel(estimate([{ ...s, quantity: Math.max(0, Number(quantities[s.id]) || 0) }]))}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t-2 border-dashed border-brand/40 pt-4 font-display text-3xl font-semibold tabular-nums" aria-live="polite">{estimateLabel(total)}</p>
          </>
        )}
        <p className="mt-3 text-sm text-ink/70">Harga akhir bisa berubah sesuai tingkat kesulitan dan disepakati lewat WhatsApp.</p>
        <div ref={result} tabIndex={-1} className="outline-none">
          {state && !pending && <p role="alert" className="mt-4 rounded-xl bg-[#ffdce2] px-4 py-3 font-medium text-[#8a1230]">{state.message}</p>}
        </div>
        <button disabled={pending} className={`${primaryButton} mt-5 w-full !bg-ink !text-cream hover:!bg-brand`}>
          {pending ? "Mengirim…" : "Kirim pesanan"}
        </button>
      </aside>
    </form>
  );
}

export function OrdersClosed({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-line p-8 md:p-12">
      <h2 className="text-2xl">Pemesanan lewat website sedang ditutup</h2>
      <p className="mt-2 max-w-[50ch] text-mist">Kamu tetap bisa bertanya lewat WhatsApp.</p>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`mt-6 ${outlineButton}`}><WhatsAppIcon /> Chat WhatsApp</a>
    </div>
  );
}
