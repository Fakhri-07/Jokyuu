const STEPS = [
  ["Isi form pesanan", "Pilih layanan, jumlah halaman atau slide, dan deadline. Estimasi biayanya langsung terlihat."],
  ["Konfirmasi di WhatsApp", "Kirim kode pesananmu ke admin. Detail tugas, file, dan harga akhir disepakati di sini."],
  ["Kami kerjakan", "Tugas dikerjakan sesuai kesepakatan. Ada pertanyaan? Chat saja."],
  ["Terima hasilnya", "Cek hasilnya. Kalau ada kesalahan pengerjaan dari kami, revisinya gratis."],
] as const;

export function Steps() {
  return (
    <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map(([title, text], i) => (
        <li key={title} className="border-t border-dashed border-lilac/60 pt-5">
          <span className="grid size-10 place-items-center rounded-full bg-cream font-display text-lg font-semibold text-ink" aria-hidden>{i + 1}</span>
          <h3 className="mt-4 text-xl font-medium">{title}</h3>
          <p className="mt-1.5 text-mist">{text}</p>
        </li>
      ))}
    </ol>
  );
}
