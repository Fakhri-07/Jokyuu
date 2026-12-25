-- Pembuatan CV dan Bantuan Tugas Sekolah: mulai Rp5.000.
update public.services set price_type = 'starting', price_min = 5000, price_max = null
where slug in ('pembuatan-cv', 'bantuan-tugas-sekolah');
