import type { Category } from "./types";

/** Pesan WhatsApp otomatis dari kartu layanan dan daftar harga. */
export const WA_MESSAGES: Record<Category, string> = {
  "tulis-tangan": "Halo Jokyuu.Tugas! Saya ingin memesan jasa tulis tangan. Boleh minta informasi lebih lanjut mengenai pengerjaannya?",
  dokumen: "Halo Jokyuu.Tugas! Saya tertarik memesan jasa makalah dan dokumen. Boleh minta informasi lebih lanjut?",
  powerpoint: "Halo Jokyuu.Tugas! Saya ingin memesan jasa PowerPoint. Boleh minta informasi lebih lanjut?",
  rangkuman: "Halo Jokyuu.Tugas! Saya ingin memesan jasa rangkuman materi dosen. Boleh minta informasi lebih lanjut?",
  desain: "Halo Jokyuu.Tugas! Saya ingin memesan jasa desain. Boleh minta informasi lebih lanjut?",
};

/** Ketentuan dari poster daftar harga. */
export const TERMS = [
  "Layanan berharga \"Mulai\" atau rentang: harga akhirnya disepakati lewat WhatsApp.",
  "Biaya cover dihitung terpisah dari harga makalah.",
  "Deadline mendadak dikenakan biaya tambahan.",
  "Revisi kesalahan pengerjaan gratis.",
  "Tulis tangan hanya melayani area Pekanbaru.",
  "Konsultasi harga sebelum pengerjaan.",
];

export const FAQ: { q: string; a: string }[] = [
  { q: "Apakah layanan tulis tangan bisa untuk luar Pekanbaru?", a: "Belum bisa. Tulis tangan hanya untuk area Pekanbaru. Pengetikan, PPT, rangkuman, dan desain tidak dibatasi lokasi." },
  { q: "Apakah estimasi di form sudah harga akhir?", a: "Untuk layanan berharga pas, estimasinya mengikuti daftar harga. Untuk layanan berharga \"Mulai\" atau rentang, harga akhirnya disepakati lewat WhatsApp sebelum tugas dikerjakan." },
  { q: "Deadline-nya mendadak, masih bisa?", a: "Tanyakan dulu lewat WhatsApp supaya kami cek bisa atau tidaknya. Deadline mendadak dikenakan biaya tambahan." },
  { q: "Bagaimana kalau ada yang salah di hasilnya?", a: "Revisi untuk kesalahan pengerjaan dari kami gratis. Kirim bagian yang perlu diperbaiki lewat WhatsApp." },
  { q: "Bagaimana cara mengirim file tugas?", a: "Setelah mengisi form, kirim file atau foto tugasmu lewat WhatsApp bersama kode pesanan." },
  { q: "Bagaimana cara membayarnya?", a: "Pembayaran dilakukan manual, tidak lewat website. Caranya disepakati dengan admin di WhatsApp." },
  { q: "Berapa biaya penyusunan makalah?", a: "Dihitung per halaman dengan tarif yang sama untuk semua bahan, baik jurnal, materi dosen, maupun referensi lain. Tarif terbarunya ada di daftar harga." },
  { q: "Cover makalah gratis atau bayar?", a: "Kalau cover-nya sudah kamu siapkan, gratis. Kalau kami yang membuatkan, ada biaya terpisah sesuai daftar harga." },
  { q: "Bisa pesan beberapa layanan sekaligus?", a: "Bisa. Centang semua yang kamu butuhkan di form, nanti estimasinya dijumlahkan." },
];
