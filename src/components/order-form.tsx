"use client";

import { FileText, NotebookText, Palette, PenLine, Presentation } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitOrder, type OrderState } from "@/app/actions/order";
import { EmptyState } from "@/components/empty-state";
import { Checkbox, primaryButton, submitWith, TextArea, TextField } from "@/components/form";
import { Mascot } from "@/components/mascot";
import { OrderSuccess } from "@/components/order-success";
import { outlineButton } from "@/components/pill";
import { toast } from "@/components/toast";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { estimate, estimateLabel, priceLabel } from "@/lib/format";
import { CATEGORIES, type Category, type Service } from "@/lib/types";

type Cover = "own" | "made" | "none";
const PAPER = "penyusunan-makalah";
const TYPING = "pengetikan-word";
const OWN_COVER = "cover-dari-pelanggan";
const MADE_COVER = "pembuatan-cover";

const GUIDE: Record<Category, { icon: typeof PenLine; example: string }> = {
  "tulis-tangan": { icon: PenLine, example: "salin materi bab 2 ke folio bergaris, tinta biru" },
  dokumen: { icon: FileText, example: "makalah dari jurnal tentang ekosistem, Times New Roman 12, spasi 1,5" },
  powerpoint: { icon: Presentation, example: "PPT presentasi kelompok, tema biru, materi dari file Word" },
  rangkuman: { icon: NotebookText, example: "rangkum materi pertemuan 3 sampai 5 jadi poin-poin" },
  desain: { icon: Palette, example: "poster A3 seminar kampus, lengkap dengan tanggal dan narasumber" },
};

const submit = async (prev: OrderState, form: FormData) => {
  const result = await submitOrder(prev, form);
  if (result) toast(result.message, result.ok);
  return result;
};

export function OrderForm({ services, initialSlug, today }: { services: Service[]; initialSlug?: string; today: string }) {
  const [state, action, pending] = useActionState(submit, null);
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    // Cover dari pelanggan selalu menempel pada makalah.
    const slugs = initialSlug === OWN_COVER ? [PAPER, OWN_COVER] : [initialSlug];
    return Object.fromEntries(services.filter((s) => slugs.includes(s.slug)).map((s) => [s.id, "1"]));
  });
  const [cover, setCover] = useState<Cover | null>(initialSlug === OWN_COVER ? "own" : null);
  const [localError, setLocalError] = useState("");
  const alert = useRef<HTMLDivElement>(null);
  const errors = (state && "errors" in state && state.errors) || {};

  // Datang dari tombol "Pesan Sekarang": langsung tunjukkan kategori yang terpilih.
  useEffect(() => {
    const category = services.find((s) => s.slug === initialSlug)?.category;
    if (category) document.getElementById(`pilih-${category}`)?.scrollIntoView({ block: "start" });
  }, [services, initialSlug]);

  useEffect(() => {
    if (state && !state.ok) alert.current?.focus();
  }, [state]);

  if (state && "code" in state) return <OrderSuccess {...state} />;

  const bySlug = (slug: string) => services.find((s) => s.slug === slug);
  const ownCover = bySlug(OWN_COVER);
  const madeCover = bySlug(MADE_COVER);
  const chosen = services.filter((s) => s.id in quantities);
  // Makalah dan pengetikan sama-sama bisa memakai cover; pilihannya muncul di bawah yang terakhir.
  const coverHost = chosen.findLast((s) => s.slug === PAPER || s.slug === TYPING);
  const askCover = Boolean(coverHost && (ownCover || madeCover));
  const coverOptions: [Cover, string, string][] = [
    ...(ownCover ? [["own", "Dari saya", priceLabel(ownCover)] as [Cover, string, string]] : []),
    ...(madeCover ? [["made", "Dibuat Jokyuu.Tugas", `+${priceLabel(madeCover)}`] as [Cover, string, string]] : []),
    ["none", "Tanpa cover", ""],
  ];
  const quantity = (s: Service) => (s.per_unit ? Math.max(0, Number(quantities[s.id]) || 0) : 1);
  const lineTotal = (s: Service) => estimate([{ ...s, quantity: quantity(s) }]);
  const total = estimate(chosen.map((s) => ({ ...s, quantity: quantity(s) })));
  const items = chosen.map((s) => ({
    service_id: s.id,
    name: s.name,
    quantity: s.per_unit ? (quantities[s.id].trim() ? Number(quantities[s.id]) : null) : 1,
  }));
  const message = localError || (state && !state.ok ? state.message : "");
  const expression = pending ? "working" : message ? "sleepy" : chosen.length === 0 ? "thinking" : "working";
  const bubble = pending ? "Sebentar, lagi dikirim ya~" : message ? "Ada yang perlu dicek dulu, nih" : chosen.length === 0 ? "Mau dibantu apa hari ini?" : "Siap, aku catat ya~";

  const set = (service: Service | undefined, on: boolean) => {
    if (!service) return;
    setQuantities((q) => {
      const next = { ...q };
      if (on) next[service.id] ??= "1";
      else delete next[service.id];
      return next;
    });
  };
  const toggle = (s: Service) => {
    setLocalError("");
    const on = !(s.id in quantities);
    set(s, on);
    // Pilihan cover ikut dikosongkan saat dokumennya mulai dipilih atau tidak ada lagi.
    const others = chosen.some((c) => c.id !== s.id && (c.slug === PAPER || c.slug === TYPING));
    if ((s.slug === PAPER || s.slug === TYPING) && !others) {
      setCover(null);
      set(ownCover, false);
      set(madeCover, false);
    }
  };
  const answerCover = (value: Cover) => {
    setLocalError("");
    setCover(value);
    set(ownCover, value === "own");
    set(madeCover, value === "made");
  };
  const hidden = (s: Service) => s.slug === OWN_COVER || (askCover && s.slug === MADE_COVER);
  const categories = (Object.keys(CATEGORIES) as Category[]).filter((c) => services.some((s) => s.category === c && !hidden(s)));
  const example = GUIDE[chosen[0]?.category ?? "dokumen"].example;
  const submitForm = submitWith(action);

  return (
    <form noValidate className="grid items-start gap-8 lg:grid-cols-12"
      onSubmit={(e) => {
        if (askCover && cover === null) {
          e.preventDefault();
          setLocalError("Pilih dulu covernya.");
          document.getElementById("cover")?.scrollIntoView({ block: "center", behavior: "smooth" });
          return;
        }
        setLocalError("");
        submitForm(e);
      }}>
      <div className="space-y-8 lg:col-span-8">
        <fieldset aria-describedby={errors.items ? "items-error" : undefined}>
          <legend className="mb-4 font-display text-2xl font-extrabold">Butuh bantuan apa?</legend>
          {errors.items && <p id="items-error" className="mb-3 font-medium text-rose">{errors.items}</p>}
          <div className="space-y-4">
            {categories.map((category) => {
              const Icon = GUIDE[category].icon;
              return (
                <div key={category} id={`pilih-${category}`} className="surface scroll-mt-24 overflow-hidden p-2">
                  <h3 className="flex items-center gap-2.5 px-3 py-2.5 text-lg"><Icon className="size-5 text-grape" aria-hidden />{CATEGORIES[category]}</h3>
                  <ul>
                    {services.filter((s) => s.category === category && !hidden(s)).map((s) => {
                      const active = s.id in quantities;
                      return (
                        <li key={s.id} className={`rounded-2xl px-3 transition-colors ${active ? "bg-lav" : "hover:bg-paper"}`}>
                          <div className="flex flex-wrap items-center gap-x-4">
                            <label className="flex min-h-13 flex-1 items-center gap-3 py-2">
                              <input type="checkbox" checked={active} onChange={() => toggle(s)} className="size-5 shrink-0 accent-grape" />
                              <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4">
                                <span className="font-medium">{s.name}</span>
                                <span className="font-semibold tabular-nums text-grape">{priceLabel(s)}{s.per_unit && ` /${s.unit}`}</span>
                              </span>
                            </label>
                            {active && s.per_unit && (
                              <label className="mb-3 flex w-full items-center gap-3 pl-8 sm:mb-0 sm:w-auto sm:pl-0">
                                <span className="text-sm text-muted">Jumlah {s.unit}</span>
                                <input type="number" inputMode="numeric" min={1} max={1000} value={quantities[s.id]}
                                  onChange={(e) => setQuantities((q) => ({ ...q, [s.id]: e.target.value }))}
                                  className="field !min-h-11 !w-24 !py-1 text-center tabular-nums" />
                              </label>
                            )}
                          </div>
                          {askCover && s.id === coverHost?.id && (
                            <div id="cover" role="radiogroup" aria-labelledby="cover-label" className="mb-3 ml-8 rounded-2xl bg-white p-4">
                              <p id="cover-label" className="font-semibold">Covernya dari mana?</p>
                              <div className="mt-1 flex flex-wrap gap-x-7">
                                {coverOptions.map(([value, label, price]) => (
                                  <label key={value} className="flex min-h-11 items-center gap-2.5">
                                    <input type="radio" name="punya-cover" checked={cover === value} onChange={() => answerCover(value)} className="size-5 accent-grape" />
                                    <span>{label} {price && <span className="font-semibold text-grape">({price})</span>}</span>
                                  </label>
                                ))}
                              </div>
                              {localError && <p className="mt-1 font-medium text-rose">{localError}</p>}
                            </div>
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

        {chosen.some((s) => s.pekanbaru_only) && (
          <div className="rounded-[1.75rem] bg-blush px-5 py-3 font-medium">
            <Checkbox name="pekanbaru" label="Saya berada di Pekanbaru (syarat layanan tulis tangan)" />
          </div>
        )}

        <fieldset className="surface space-y-5 p-6">
          <legend className="float-left mb-4 w-full font-display text-2xl font-extrabold">Ceritakan tugasnya</legend>
          <div className="clear-both"><TextArea label="Deskripsi pekerjaan" name="description" rows={5} maxLength={2000} error={errors.description} placeholder={`Contoh: ${example}`} /></div>
          <TextField label="Deadline" name="deadline" type="date" min={today} error={errors.deadline} hint="Deadline mendadak dikenakan biaya tambahan." />
          <TextArea label="Catatan tambahan (opsional)" name="notes" rows={3} maxLength={1000} error={errors.notes} />
        </fieldset>

        <fieldset className="surface p-6">
          <legend className="float-left mb-4 w-full font-display text-2xl font-extrabold">Kontak kamu</legend>
          <div className="clear-both grid gap-5 sm:grid-cols-2">
            <TextField label="Nama" name="name" autoComplete="name" maxLength={80} error={errors.name} />
            <TextField label="Nomor WhatsApp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" error={errors.whatsapp} />
          </div>
        </fieldset>
        <div aria-hidden className="absolute -left-[9999px]">
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:col-span-4">
        <Mascot expression={expression} message={bubble} size="xs" className="mx-auto -mb-3" />
        <div className="surface relative p-6">
          <h2 className="text-xl">Rincian biaya</h2>
          {chosen.length === 0 ? <p className="mt-2 text-muted">Pilih layanan untuk melihat estimasinya.</p> : (
            <>
              <ul className="mt-3">
                {chosen.map((s) => (
                  <li key={s.id} className="flex justify-between gap-4 border-t-2 border-dotted border-line py-2.5 first:border-0">
                    <span>
                      {s.name}
                      {s.per_unit && <span className="block text-sm text-muted">{quantity(s)} {s.unit} × {priceLabel(s)}</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">{estimateLabel(lineTotal(s))}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-line pt-4" aria-live="polite">
                <span className="font-semibold">Total estimasi</span>
                <span className="text-right font-display text-2xl font-extrabold tabular-nums text-grape">{estimateLabel(total)}</span>
              </p>
            </>
          )}
          <p className="mt-3 text-sm text-muted">{total.max === total.min
              ? "Dihitung dari daftar harga. Deadline mendadak dikenakan biaya tambahan."
              : "Ini estimasi, bukan harga final. Harga akhirnya disepakati lewat WhatsApp."}</p>
          <div ref={alert} tabIndex={-1} className="outline-none">
            {message && !pending && <p role="alert" className="mt-4 rounded-2xl bg-blush px-4 py-3 font-medium text-rose">{message}</p>}
          </div>
          <button disabled={pending} className={`${primaryButton} mt-5 w-full`}>{pending ? "Mengirim…" : "Kirim pesanan"}</button>
        </div>
      </aside>
    </form>
  );
}

export function OrdersClosed({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <EmptyState title="Pemesanan lewat website sedang ditutup">
      <p>Kamu tetap bisa bertanya lewat WhatsApp.</p>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`mt-5 ${outlineButton}`}><WhatsAppIcon /> Chat WhatsApp</a>
    </EmptyState>
  );
}
