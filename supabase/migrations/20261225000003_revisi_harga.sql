-- Revisi harga: makalah Rp1.000/halaman untuk semua jenis bahan, rangkuman Rp10.000.

update public.services
set name = 'Penyusunan makalah',
    description = 'Disusun dari jurnal, materi dosen, atau bahan lain. Tarifnya sama untuk semua sumber.',
    note = 'Cover dihitung terpisah.',
    price_type = 'fixed', price_min = 1000, price_max = null,
    unit = 'halaman', per_unit = true, sort_order = 25
where slug = 'penyusunan-makalah';

update public.services
set price_type = 'fixed', price_min = 10000, price_max = null, note = ''
where slug = 'rangkuman-materi';
