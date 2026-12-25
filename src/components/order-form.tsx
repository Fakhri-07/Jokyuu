"use client";

import { FileText, IdCard, NotebookText, Palette, Paperclip, PenLine, Presentation, School, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { submitOrder, type OrderState } from "@/app/actions/order";
import { EmptyState } from "@/components/empty-state";
import { Checkbox, primaryButton, Select, submitWith, TextArea, TextField } from "@/components/form";
import { Mascot } from "@/components/mascot";
import { OrderSuccess } from "@/components/order-success";
import { outlineButton } from "@/components/pill";
import { toast } from "@/components/toast";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { DETAIL_FIELDS } from "@/lib/content";
import { rateLabel, rateNote } from "@/lib/format";
import { detailKey } from "@/lib/order-details";
import { ACCEPT, fileProblem, MAX_FILES, uploadOrderFiles } from "@/lib/order-files";
import { CATEGORIES, type Category, type Service } from "@/lib/types";

const GUIDE: Record<Category, { icon: typeof PenLine; example: string }> = {
  "tulis-tangan": { icon: PenLine, example: "salin materi bab 2 ke folio bergaris, tinta biru" },
  dokumen: { icon: FileText, example: "makalah dari jurnal tentang ekosistem, Times New Roman 12, spasi 1,5" },
  powerpoint: { icon: Presentation, example: "PPT presentasi kelompok, tema biru, materi dari file Word" },
  rangkuman: { icon: NotebookText, example: "rangkum materi pertemuan 3 sampai 5 jadi poin-poin" },
  desain: { icon: Palette, example: "poster A3 seminar kampus, lengkap dengan tanggal dan narasumber" },
  cv: { icon: IdCard, example: "lulusan SMK jurusan akuntansi, pernah magang 3 bulan, bisa Excel, ingin desain warna biru" },
  "tugas-sekolah": { icon: School, example: "10 soal persamaan kuadrat, dibahas langkah pengerjaannya" },
};

export function OrderForm({ services, initialSlug, today }: { services: Service[]; initialSlug?: string; today: string }) {
  // Nilainya jumlah halaman atau slide, dan boleh kosong.
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    const initial = services.find((s) => s.slug === initialSlug);
    return initial ? { [initial.id]: "" } : {};
  });
  // Jawaban pertanyaan tambahan, per layanan.
  const [details, setDetails] = useState<Record<string, Record<string, string>>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const alert = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  // File dikirim langsung ke penyimpanan setelah pesanannya tersimpan.
  const [state, action, pending] = useActionState(async (prev: OrderState, form: FormData): Promise<OrderState> => {
    const result = await submitOrder(prev, form);
    if (result) toast(result.message, result.ok);
    if (!result || !("code" in result) || files.length === 0) return result;
    return { ...result, failedFiles: await uploadOrderFiles(result.id, files) };
  }, null);
  const errors = (state && "errors" in state && state.errors) || {};

  // Datang dari tautan layanan tertentu: langsung tunjukkan kategorinya.
  useEffect(() => {
    const category = services.find((s) => s.slug === initialSlug)?.category;
    if (category) document.getElementById(`pilih-${category}`)?.scrollIntoView({ block: "start" });
  }, [services, initialSlug]);

  useEffect(() => {
    if (state && !state.ok) alert.current?.focus();
  }, [state]);

  if (state && "code" in state) return <OrderSuccess {...state} />;

  const chosen = services.filter((s) => s.id in quantities);
  const items = chosen.map((s) => ({
    service_id: s.id,
    name: s.name,
    quantity: s.per_unit && quantities[s.id].trim() ? Number(quantities[s.id]) : null,
    details: Object.fromEntries((DETAIL_FIELDS[s.category] ?? []).map((f) => [f.key, details[s.id]?.[f.key] ?? ""])),
  }));
  const message = state && !state.ok ? state.message : "";
  const expression = pending ? "working" : message ? "sleepy" : chosen.length === 0 ? "thinking" : "working";
  const bubble = pending ? "Sebentar, lagi dikirim ya~" : message ? "Ada yang perlu dicek dulu, nih" : chosen.length === 0 ? "Mau dibantu apa hari ini?" : "Siap, aku catat ya~";

  const toggle = ({ id }: Service) =>
    setQuantities(({ [id]: current, ...rest }) => (current === undefined ? { ...rest, [id]: "" } : rest));

  const addFiles = (picked: File[]) => {
    const problem = picked.map(fileProblem).find(Boolean) ?? (files.length + picked.length > MAX_FILES ? `Maksimal ${MAX_FILES} file.` : "");
    setFileError(problem);
    if (!problem) setFiles([...files, ...picked]);
    // Supaya file yang sama bisa dipilih lagi setelah dihapus.
    if (picker.current) picker.current.value = "";
  };

  const categories = (Object.keys(CATEGORIES) as Category[]).filter((c) => services.some((s) => s.category === c));
  const only = (category: Category) => chosen.length > 0 && chosen.every((s) => s.category === category);
  const descriptionLabel = only("cv") ? "Informasi atau pengalaman yang ingin dimasukkan" : only("tugas-sekolah") ? "Detail tugas"
    : chosen.some((s) => s.category === "cv") ? "Detail pekerjaan, termasuk isi CV" : "Detail pekerjaan";
  const example = GUIDE[chosen[0]?.category ?? "dokumen"].example;

  return (
    <form noValidate className="grid items-start gap-8 lg:grid-cols-12" onSubmit={submitWith(action)}>
      <div className="space-y-8 lg:col-span-8">
        <fieldset aria-describedby={errors.items ? "items-error" : undefined}>
          <legend className="mb-1 font-display text-2xl font-extrabold">Butuh bantuan apa?</legend>
          <p className="mb-4 text-muted">Harga di bawah adalah tarif satuan, sebagai gambaran saja.</p>
          {errors.items && <p id="items-error" className="mb-3 font-medium text-rose">{errors.items}</p>}
          <div className="space-y-4">
            {categories.map((category) => {
              const Icon = GUIDE[category].icon;
              return (
                <div key={category} id={`pilih-${category}`} className="surface scroll-mt-24 overflow-hidden p-2">
                  <h3 className="flex items-center gap-2.5 px-3 py-2.5 text-lg"><Icon className="size-5 text-grape" aria-hidden />{CATEGORIES[category]}</h3>
                  <ul>
                    {services.filter((s) => s.category === category).map((s) => {
                      const active = s.id in quantities;
                      return (
                        <li key={s.id} className={`rounded-2xl px-3 transition-colors ${active ? "bg-lav" : "hover:bg-paper"}`}>
                          <label className="flex min-h-13 items-center gap-3 py-2">
                            <input type="checkbox" checked={active} onChange={() => toggle(s)} className="size-5 shrink-0 accent-grape" />
                            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4">
                              <span className="font-medium">{s.name}</span>
                              <span className="font-semibold tabular-nums text-grape">{rateLabel(s)}</span>
                            </span>
                          </label>
                          {active && DETAIL_FIELDS[s.category] && (
                            <div className="grid gap-4 pb-4 pl-8 pr-1 sm:grid-cols-2">
                              {DETAIL_FIELDS[s.category]?.map((f) => {
                                const props = {
                                  label: f.label, name: detailKey(s, f), error: errors[detailKey(s, f)], value: details[s.id]?.[f.key] ?? "",
                                  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                                    setDetails((d) => ({ ...d, [s.id]: { ...d[s.id], [f.key]: e.target.value } })),
                                };
                                return f.options
                                  ? <Select key={f.key} {...props} options={{ "": "Pilih…", ...Object.fromEntries(f.options.map((o) => [o, o])) }} />
                                  : <TextField key={f.key} {...props} maxLength={80} placeholder={f.placeholder} />;
                              })}
                            </div>
                          )}
                          {active && s.per_unit && (
                            <label className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-3 pl-8">
                              <span className="text-sm text-muted">Jumlah {s.unit} (opsional)</span>
                              <input type="number" inputMode="numeric" min={1} max={1000} value={quantities[s.id]} placeholder="Belum tahu"
                                onChange={(e) => setQuantities((q) => ({ ...q, [s.id]: e.target.value }))}
                                className="field !min-h-11 !w-32 !py-1 tabular-nums" />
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

        {chosen.some((s) => s.pekanbaru_only) && (
          <div className="rounded-[1.75rem] bg-blush px-5 py-3 font-medium">
            <Checkbox name="pekanbaru" label="Saya berada di Pekanbaru (syarat layanan tulis tangan)" />
          </div>
        )}

        <fieldset className="surface p-6">
          <legend className="float-left mb-4 w-full font-display text-2xl font-extrabold">Ceritakan tugasnya</legend>
          <div className="clear-both space-y-5">
            <TextArea label={descriptionLabel} name="description" rows={5} maxLength={2000} error={errors.description} placeholder={`Contoh: ${example}`} />
            <TextField label="Dibutuhkan tanggal" name="deadline" type="date" min={today} error={errors.deadline} />
            <div>
              <p className="mb-1.5 font-medium">File bahan tugas (opsional)</p>
              {files.length > 0 && (
                <ul className="mb-3 space-y-2">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-2xl bg-lav py-1 pl-4 pr-1">
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
                      <button type="button" disabled={pending} onClick={() => setFiles(files.filter((_, n) => n !== i))} aria-label={`Hapus ${f.name}`}
                        className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-white hover:text-rose"><X className="size-5" aria-hidden /></button>
                    </li>
                  ))}
                </ul>
              )}
              {files.length < MAX_FILES && (
                <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-lilac px-4 font-semibold text-grape transition-colors focus-within:border-grape hover:bg-lav">
                  <Paperclip className="size-5" aria-hidden /> {files.length ? "Tambah file" : "Pilih file"}
                  {/* Tanpa name: isi file tidak ikut terkirim bersama form. */}
                  <input ref={picker} type="file" multiple accept={ACCEPT} disabled={pending} onChange={(e) => addFiles([...(e.target.files ?? [])])} className="sr-only" />
                </label>
              )}
              <p className={`mt-1.5 text-sm ${fileError ? "text-rose" : "text-muted"}`} role={fileError ? "alert" : undefined}>
                {fileError || `PDF, Word, PowerPoint, Excel, gambar, TXT, atau ZIP. Maksimal ${MAX_FILES} file, masing-masing 10 MB.`}
              </p>
            </div>
            <TextArea label="Catatan tambahan (opsional)" name="notes" rows={3} maxLength={1000} error={errors.notes} />
          </div>
        </fieldset>

        <fieldset className="surface p-6">
          <legend className="float-left mb-4 w-full font-display text-2xl font-extrabold">Kontak kamu</legend>
          <div className="clear-both space-y-5">
            <TextField label="Nama" name="name" autoComplete="name" maxLength={80} error={errors.name} />
            <TextField label="Universitas / Sekolah" name="institution" autoComplete="organization" maxLength={120} error={errors.institution} placeholder="Contoh: Universitas Muhammadiyah Riau / SMA Negeri 1 Pekanbaru" />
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
          <h2 className="text-xl">Layanan dipilih</h2>
          {chosen.length === 0 ? <p className="mt-2 text-muted">Belum ada. Centang yang kamu butuhkan.</p> : (
            <ul className="mt-2">
              {chosen.map((s) => (
                <li key={s.id} className="border-t-2 border-dotted border-line py-2.5 first:border-0">
                  {s.name}
                  <span className="block text-sm text-muted">{rateNote(s)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 rounded-2xl bg-lav px-4 py-3 text-sm">Harga akhir ditentukan admin setelah memeriksa detail tugasmu, lalu dikabari lewat WhatsApp.</p>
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
