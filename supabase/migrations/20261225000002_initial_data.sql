-- Data awal dari daftar harga Jokyuu.Tugas. Setelah ini, ubah lewat dashboard admin.

insert into public.services
  (slug, category, name, description, note, price_type, price_min, price_max, unit, per_unit, pekanbaru_only, sort_order)
values
  ('tulis-folio-biasa', 'tulis-tangan', 'Tulis tangan folio biasa', 'Tugas ditulis tangan di kertas folio biasa.', '', 'fixed', 3500, null, 'halaman', true, true, 10),
  ('tulis-double-folio', 'tulis-tangan', 'Tulis tangan double folio', 'Tugas ditulis tangan di kertas double folio.', '', 'fixed', 4000, null, 'halaman', true, true, 20),
  ('pengetikan-word', 'dokumen', 'Pengetikan Word', 'Naskah atau catatanmu diketik ulang ke Word.', '', 'fixed', 1000, null, 'halaman', true, false, 30),
  ('formatting-dokumen', 'dokumen', 'Formatting dokumen', 'Margin, spasi, penomoran, dan daftar isi dirapikan.', '', 'starting', 15000, null, '', false, false, 40),
  ('editing-dokumen', 'dokumen', 'Editing dokumen', 'Penulisan dan susunan dokumen diperbaiki.', '', 'starting', 15000, null, '', false, false, 50),
  ('cover-dari-pelanggan', 'dokumen', 'Cover dari kamu', 'Pasang cover yang sudah kamu siapkan.', '', 'fixed', 0, null, '', false, false, 60),
  ('pembuatan-cover', 'dokumen', 'Pembuatan cover', 'Cover makalah dibuatkan dari awal.', '', 'fixed', 5000, null, '', false, false, 70),
  ('penyusunan-makalah', 'dokumen', 'Bantuan penyusunan makalah', 'Bantuan menyusun dokumen dan makalah.', 'Harga menyesuaikan tingkat kesulitan.', 'custom', null, null, '', false, false, 80),
  ('pembuatan-ppt', 'powerpoint', 'Pembuatan PPT', 'Slide presentasi dibuat dari materimu.', '', 'fixed', 2000, null, 'slide', true, false, 90),
  ('perapian-ppt', 'powerpoint', 'Perapian PPT', 'Slide yang sudah ada dirapikan tampilannya.', '', 'fixed', 2000, null, 'slide', true, false, 100),
  ('rangkuman-materi', 'rangkuman', 'Rangkuman materi dosen', 'Materi kuliah diringkas ke poin pentingnya.', 'Harga awal, menyesuaikan panjang materi.', 'starting', 10000, null, '', false, false, 110),
  ('poster-sederhana', 'desain', 'Poster sederhana', 'Poster untuk tugas atau acara.', '', 'range', 15000, 25000, '', false, false, 120),
  ('desain-pengumuman', 'desain', 'Desain pengumuman', 'Pengumuman yang jelas dan enak dibaca.', '', 'starting', 15000, null, '', false, false, 130);

insert into public.site_settings (business_name, slogan, whatsapp, service_area, about)
values (
  'Jokyuu.Tugas',
  'Teman Saat Deadline Menyerang!',
  '6282278421308',
  'Pekanbaru dan sekitarnya',
  'Jokyuu.Tugas membantu mahasiswa dan pelajar membereskan urusan tugas: dari tulis tangan, pengetikan, dan merapikan dokumen sampai PowerPoint, rangkuman, dan desain sederhana. Praktis, rapi, dan harga bersahabat.'
);
