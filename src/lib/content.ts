import type { Category } from "./types";

/** Pesan WhatsApp otomatis dari kartu layanan dan daftar harga. */
export const WA_MESSAGES: Record<Category, string> = {
  "tulis-tangan": "Halo Jokyuu.Tugas! Saya ingin memesan jasa tulis tangan. Boleh minta informasi lebih lanjut mengenai pengerjaannya?",
  dokumen: "Halo Jokyuu.Tugas! Saya tertarik memesan jasa makalah dan dokumen. Boleh minta informasi lebih lanjut?",
  powerpoint: "Halo Jokyuu.Tugas! Saya ingin memesan jasa PowerPoint. Boleh minta informasi lebih lanjut?",
  rangkuman: "Halo Jokyuu.Tugas! Saya ingin memesan jasa rangkuman materi dosen. Boleh minta informasi lebih lanjut?",
  desain: "Halo Jokyuu.Tugas! Saya ingin memesan jasa desain. Boleh minta informasi lebih lanjut?",
  cv: "Halo Jokyuu.Tugas! Saya ingin memesan jasa pembuatan CV. Boleh minta informasi lebih lanjut?",
  "tugas-sekolah": "Halo Jokyuu.Tugas! Saya ingin bertanya mengenai layanan bantuan tugas sekolah. Boleh minta informasi lebih lanjut?",
};

export type DetailField = { key: string; label: string; options?: readonly string[]; placeholder?: string };

/** Pertanyaan tambahan di form pesanan, dan daftar kebutuhan di halaman Layanan. Semuanya wajib diisi. */
export const DETAIL_FIELDS: Partial<Record<Category, DetailField[]>> = {
  cv: [
    { key: "tujuan", label: "Tujuan pembuatan CV", options: ["Melamar pekerjaan", "Magang", "Organisasi atau kepanitiaan", "Mahasiswa dan fresh graduate"] },
  ],
  "tugas-sekolah": [
    { key: "jenjang", label: "Jenjang pendidikan", options: ["SMP", "SMA", "SMK"] },
    { key: "mapel", label: "Mata pelajaran", placeholder: "Contoh: Biologi" },
    {
      key: "bantuan", label: "Jenis bantuan",
      options: ["Rangkuman materi", "Makalah sekolah", "PowerPoint", "Pengetikan tugas", "Desain tugas atau poster", "Latihan soal dan pembahasan", "Tugas sekolah lainnya"],
    },
  ],
};

/** Ketentuan dari poster daftar harga. */
export const TERMS = [
  "Harga di daftar adalah tarif satuan. Harga akhir ditentukan admin setelah memeriksa detail tugas.",
  "Biaya cover dihitung terpisah dari harga makalah.",
  "Deadline mendadak dikenakan biaya tambahan.",
  "Revisi kesalahan pengerjaan gratis.",
  "Tulis tangan hanya melayani area Pekanbaru.",
  "Konsultasi harga sebelum pengerjaan.",
];

export const FAQ: { q: string; a: string }[] = [
  { q: "Apakah layanan tulis tangan bisa untuk luar Pekanbaru?", a: "Belum bisa. Tulis tangan hanya untuk area Pekanbaru. Pengetikan, PPT, rangkuman, dan desain tidak dibatasi lokasi." },
  { q: "Bagaimana harga akhirnya ditentukan?", a: "Daftar harga berisi tarif satuan sebagai gambaran. Setelah pesananmu masuk, admin memeriksa detailnya lalu mengabari harga akhirnya lewat WhatsApp sebelum tugas dikerjakan." },
  { q: "Deadline-nya mendadak, masih bisa?", a: "Tanyakan dulu lewat WhatsApp supaya kami cek bisa atau tidaknya. Deadline mendadak dikenakan biaya tambahan." },
  { q: "Bagaimana kalau ada yang salah di hasilnya?", a: "Revisi untuk kesalahan pengerjaan dari kami gratis. Kirim bagian yang perlu diperbaiki lewat WhatsApp." },
  { q: "Bagaimana cara mengirim file tugas?", a: "Lampirkan di form pesanan, maksimal 5 file dengan ukuran masing-masing 10 MB. File yang lebih besar bisa dikirim lewat WhatsApp bersama nomor pesanan." },
  { q: "Bagaimana cara membayarnya?", a: "Pembayaran dilakukan manual, tidak lewat website. Caranya disepakati dengan admin di WhatsApp." },
  { q: "Berapa biaya penyusunan makalah?", a: "Dihitung per halaman dengan tarif yang sama untuk semua bahan, baik jurnal, materi dosen, maupun referensi lain. Tarif terbarunya ada di daftar harga." },
  { q: "Cover makalah gratis atau bayar?", a: "Kalau cover-nya sudah kamu siapkan, gratis. Kalau kami yang membuatkan, ada biaya terpisah sesuai daftar harga." },
  { q: "Bisa pesan beberapa layanan sekaligus?", a: "Bisa. Centang semua yang kamu butuhkan di form pesanan." },
];
