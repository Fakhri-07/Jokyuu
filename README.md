# Jokyuu.Tugas

Website pemesanan Jokyuu.Tugas dengan estimasi biaya dan dashboard admin.
Dibuat dengan Next.js, TypeScript, Tailwind CSS, dan Supabase (PostgreSQL).

## 1. Siapkan Supabase

1. Buat proyek di [supabase.com](https://supabase.com). Pilih region Singapore.
2. Buka **SQL Editor**, lalu jalankan isi kedua file ini secara berurutan, masing-masing satu kali:
   - `supabase/migrations/20261225000001_schema.sql` (tabel, fungsi, dan hak akses)
   - `supabase/migrations/20261225000002_initial_data.sql` (layanan, harga, dan pengaturan awal)
   - `supabase/migrations/20261225000003_revisi_harga.sql` (revisi harga makalah dan rangkuman)
3. Buka **Authentication → Users → Add user**, lalu buat akun admin dengan email dan password yang kuat.
4. Daftarkan akun itu sebagai admin lewat SQL Editor (ganti emailnya):

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'email-admin@contoh.com';
   ```

5. Di pengaturan **Authentication**, matikan pendaftaran pengguna baru. Akun lain tetap tidak bisa membuka data, tetapi pendaftaran memang tidak dipakai.

## 2. Jalankan di laptop

Butuh Node.js 22 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev
```

Website ada di http://localhost:3000 dan admin di http://localhost:3000/admin.

| Variabel | Isi |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key atau anon key. **Jangan** secret/service_role key |
| `NEXT_PUBLIC_SITE_URL` | Alamat website, untuk SEO |

Tanpa variabel Supabase, website tetap terbuka, tetapi harga, form pesanan, dan admin belum berfungsi.

## 3. Deploy ke Vercel

1. Di [vercel.com](https://vercel.com), pilih **Add New → Project**, lalu impor repo ini.
2. Isi ketiga variabel di atas pada **Environment Variables**. Untuk `NEXT_PUBLIC_SITE_URL`, pakai alamat website yang sebenarnya.
3. Klik **Deploy**. Kalau variabel diubah setelahnya, lakukan **Redeploy**.

Paket Hobby Vercel hanya untuk penggunaan non-komersial. Proyek Supabase gratis dapat dijeda bila lama tidak aktif; aktifkan kembali dari dashboard Supabase.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run lint` | Pemeriksaan lint |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm test` | Uji harga, aturan pesanan, dan hak akses database |

## Struktur

- `src/app/(site)`: halaman publik
- `src/app/admin`: login dan dashboard
- `src/app/actions`: proses simpan data (server actions)
- `src/lib`: akses data, autentikasi, format harga
- `supabase/migrations`: skema database
- `public/images/mascots`: enam pose maskot asli, dipakai lewat `src/components/mascot.tsx`

## Mengubah isi

Harga, layanan, ulasan, nomor WhatsApp, slogan, dan pengumuman diubah lewat `/admin`. Teks FAQ dan ketentuan ada di `src/lib/content.ts`.

Harga pesanan selalu dihitung ulang di database oleh fungsi `create_order`, sehingga angka dari browser tidak dipakai.
