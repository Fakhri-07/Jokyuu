-- Layanan Pembuatan CV dan Bantuan Tugas Sekolah, serta asal universitas/sekolah pelanggan.
-- Hanya menambah: pesanan dan layanan lama tidak berubah.

alter table public.services drop constraint services_category_check;
alter table public.services add constraint services_category_check
  check (category in ('tulis-tangan', 'dokumen', 'powerpoint', 'rangkuman', 'desain', 'cv', 'tugas-sekolah'));

insert into public.services (slug, category, name, description, price_type, sort_order) values
  ('pembuatan-cv', 'cv', 'Pembuatan CV',
   'Jasa pembuatan Curriculum Vitae (CV) dengan desain yang rapi, menarik, profesional, dan disesuaikan dengan kebutuhan pelanggan.', 'custom', 140),
  ('bantuan-tugas-sekolah', 'tugas-sekolah', 'Bantuan Tugas Sekolah',
   'Untuk siswa SMP, SMA, dan SMK. Latihan soal dibahas langkah demi langkah supaya materinya dipahami.', 'custom', 150)
on conflict (slug) do nothing;

-- '' untuk pesanan yang masuk sebelum kolom ini ada.
alter table public.orders add column institution text not null default '' check (char_length(institution) <= 120);
-- Jawaban khusus per layanan, misalnya {"jenjang": "SMA", "mapel": "Biologi"}.
alter table public.order_items add column details jsonb not null default '{}' check (jsonb_typeof(details) = 'object');

drop function public.create_order(text, text, jsonb, text, date, text, boolean);
create function public.create_order(
  p_name text,
  p_whatsapp text,
  p_items jsonb,
  p_description text,
  p_deadline date,
  p_notes text default '',
  p_pekanbaru boolean default false,
  p_institution text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_wa text := regexp_replace(coalesce(p_whatsapp, ''), '\D', '', 'g');
  v_description text := btrim(coalesce(p_description, ''));
  v_notes text := btrim(coalesce(p_notes, ''));
  -- null hanya dari website versi sebelumnya, yang belum punya kolom ini.
  v_institution text := btrim(p_institution);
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
  elsif char_length(v_institution) not between 2 and 120 then
    raise exception 'ORDER:Universitas / sekolah harus 2–120 karakter.';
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
     or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'ORDER:Pilih minimal satu layanan.';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e ->> 'service_id', '') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
       or coalesce(e ->> 'quantity', '1') !~ '^[0-9]{1,4}$'
       or jsonb_typeof(coalesce(e -> 'details', '{}')) <> 'object'
       or char_length((e -> 'details')::text) > 2000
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

  insert into public.orders (code, customer_id, customer_name, institution, description, notes, deadline, pekanbaru_confirmed)
  values (v_code, v_customer, v_name, coalesce(v_institution, ''), v_description, v_notes, p_deadline, coalesce(p_pekanbaru, false))
  returning id into v_order;

  insert into public.order_items
    (order_id, service_id, service_name, price_type, unit, quantity, price_min, price_max, details)
  select v_order, s.id, s.name, s.price_type, s.unit,
         case when s.per_unit then (e ->> 'quantity')::integer end,
         s.price_min, s.price_max, coalesce(e -> 'details', '{}')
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

revoke execute on function public.create_order(text, text, jsonb, text, date, text, boolean, text) from public, anon, authenticated;
grant execute on function public.create_order(text, text, jsonb, text, date, text, boolean, text) to anon, authenticated;
