-- Harga akhir ditentukan admin. Tidak ada lagi estimasi otomatis, dan status dibuat sederhana.
-- Tidak ada pesanan yang dihapus. Kolom estimate_* dibiarkan sebagai arsip pesanan lama.

-- ---------------------------------------------------------------- status

alter table public.orders disable trigger user;
alter table public.orders drop constraint orders_status_check;
update public.orders set status = case status
  when 'baru' then 'menunggu' when 'dikonfirmasi' then 'menunggu'
  when 'dikerjakan' then 'diproses' when 'revisi' then 'diproses' else status end;
update public.order_status_history set status = case status
  when 'baru' then 'menunggu' when 'dikonfirmasi' then 'menunggu'
  when 'dikerjakan' then 'diproses' when 'revisi' then 'diproses' else status end;
alter table public.orders alter column status set default 'menunggu';
alter table public.orders add constraint orders_status_check
  check (status in ('menunggu', 'diproses', 'selesai', 'dibatalkan'));
alter table public.orders enable trigger user;

-- ---------------------------------------------------------------- pesanan

-- null: pelanggan belum tahu jumlahnya, atau layanannya tidak dihitung per satuan.
alter table public.order_items alter column quantity drop not null, alter column quantity drop default;

create or replace function public.create_order(
  p_name text,
  p_whatsapp text,
  p_items jsonb,
  p_description text,
  p_deadline date,
  p_notes text default '',
  p_pekanbaru boolean default false
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_wa text := regexp_replace(coalesce(p_whatsapp, ''), '\D', '', 'g');
  v_description text := btrim(coalesce(p_description, ''));
  v_notes text := btrim(coalesce(p_notes, ''));
  v_customer uuid;
  v_order uuid;
  v_code text;
  v_count integer;
  v_local boolean;
begin
  if not coalesce((select orders_open from public.site_settings), false) then
    raise exception 'ORDER:Pemesanan sedang ditutup sementara.';
  end if;

  if v_wa like '0%' then v_wa := '62' || substr(v_wa, 2);
  elsif v_wa like '8%' then v_wa := '62' || v_wa;
  end if;

  if char_length(v_name) not between 2 and 80 then
    raise exception 'ORDER:Nama harus 2–80 karakter.';
  elsif v_wa !~ '^62[0-9]{8,13}$' then
    raise exception 'ORDER:Nomor WhatsApp tidak valid.';
  elsif char_length(v_description) not between 10 and 2000 then
    raise exception 'ORDER:Deskripsi harus 10–2000 karakter.';
  elsif char_length(v_notes) > 1000 then
    raise exception 'ORDER:Catatan maksimal 1000 karakter.';
  elsif p_deadline is null or p_deadline < (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'ORDER:Deadline tidak boleh di masa lalu.';
  elsif p_deadline > (now() at time zone 'Asia/Jakarta')::date + 365 then
    raise exception 'ORDER:Deadline maksimal satu tahun dari sekarang.';
  elsif p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 13 then
    raise exception 'ORDER:Pilih minimal satu layanan.';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e ->> 'service_id', '') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
       or coalesce(e ->> 'quantity', '1') !~ '^[0-9]{1,4}$'
  ) then
    raise exception 'ORDER:Data layanan tidak valid.';
  end if;

  -- Kunci per nomor: mencegah dua permintaan bersamaan melewati batas.
  perform pg_advisory_xact_lock(hashtextextended(v_wa, 0));
  select count(*) into v_count
  from public.orders o join public.customers c on c.id = o.customer_id
  where c.whatsapp = v_wa and o.created_at > now() - interval '1 hour';
  if v_count >= 5 then
    raise exception 'ORDER:Terlalu banyak pesanan dari nomor ini. Coba lagi nanti atau hubungi WhatsApp kami.';
  end if;

  insert into public.customers (name, whatsapp) values (v_name, v_wa)
  on conflict (whatsapp) do nothing;
  select id into v_customer from public.customers where whatsapp = v_wa;

  loop
    v_code := 'JKY-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
      || upper(substr(md5(gen_random_uuid()::text), 1, 5));
    exit when not exists (select 1 from public.orders where code = v_code);
  end loop;

  insert into public.orders (code, customer_id, customer_name, description, notes, deadline, pekanbaru_confirmed)
  values (v_code, v_customer, v_name, v_description, v_notes, p_deadline, coalesce(p_pekanbaru, false))
  returning id into v_order;

  insert into public.order_items
    (order_id, service_id, service_name, price_type, unit, quantity, price_min, price_max)
  select v_order, s.id, s.name, s.price_type, s.unit,
         case when s.per_unit then (e ->> 'quantity')::integer end,
         s.price_min, s.price_max
  from (
    select distinct on (x ->> 'service_id') x as e
    from jsonb_array_elements(p_items) x
  ) picked
  join public.services s on s.id = (e ->> 'service_id')::uuid and s.is_active
  where not s.per_unit or coalesce((e ->> 'quantity')::integer, 1) between 1 and 1000;
  get diagnostics v_count = row_count;
  if v_count <> jsonb_array_length(p_items) then
    raise exception 'ORDER:Ada layanan yang tidak tersedia atau jumlahnya tidak valid. Muat ulang halaman lalu coba lagi.';
  end if;

  select bool_or(s.pekanbaru_only) into v_local
  from public.order_items i join public.services s on s.id = i.service_id
  where i.order_id = v_order;

  if v_local and not coalesce(p_pekanbaru, false) then
    raise exception 'ORDER:Tulis tangan hanya tersedia di Pekanbaru. Konfirmasi lokasimu dulu.';
  end if;

  -- estimate_*: hanya agar website versi sebelumnya tidak error selama masa peralihan.
  return jsonb_build_object('id', v_order, 'code', v_code, 'estimate_min', 0, 'estimate_max', null);
end $$;

-- Pendapatan hanya dari pesanan selesai yang harga akhirnya sudah diisi admin.
create or replace function public.order_stats() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.orders),
    'by_status', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                  from (select status, count(*) n from public.orders group by status) t),
    'due_soon', (select count(*) from public.orders
                 where status in ('menunggu', 'diproses')
                   and deadline <= (now() at time zone 'Asia/Jakarta')::date + 2),
    'revenue', (select coalesce(sum(final_price), 0) from public.orders
                where status = 'selesai' and final_price is not null),
    'paid_this_month', (select coalesce(sum(amount), 0) from public.payments
                        where paid_at >= date_trunc('month', now() at time zone 'Asia/Jakarta')::date)
  )
$$;

-- ---------------------------------------------------------------- file bahan tugas

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('order-files', 'order-files', false, 10485760, array[
  'application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain', 'application/zip',
  'application/msword', 'application/vnd.ms-powerpoint', 'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]);

-- Pengunjung hanya bisa menambah file ke pesanan yang baru ia kirim: nama folder harus id pesanan
-- (acak, hanya diketahui pengirimnya), umurnya di bawah 30 menit, dan maksimal 5 file.
create function public.can_upload_order_file(p_name text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_name ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,100}$'
    and exists (select 1 from public.orders
                where id::text = split_part(p_name, '/', 1) and created_at > now() - interval '30 minutes')
    and (select count(*) from storage.objects
         where bucket_id = 'order-files' and name like split_part(p_name, '/', 1) || '/%') < 5
$$;
revoke execute on function public.can_upload_order_file(text) from public, anon, authenticated;
grant execute on function public.can_upload_order_file(text) to anon;

create policy "pelanggan mengunggah bahan pesanan" on storage.objects
  for insert to anon with check (bucket_id = 'order-files' and public.can_upload_order_file(name));
create policy "admin membaca bahan pesanan" on storage.objects
  for select to authenticated using (bucket_id = 'order-files' and (select public.is_admin()));
create policy "admin menghapus bahan pesanan" on storage.objects
  for delete to authenticated using (bucket_id = 'order-files' and (select public.is_admin()));
