-- Jokyuu.Tugas: skema, fungsi, dan Row Level Security.

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  category text not null check (category in ('tulis-tangan', 'dokumen', 'powerpoint', 'rangkuman', 'desain')),
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  note text not null default '' check (char_length(note) <= 200),
  -- fixed: harga pas · starting: mulai dari · range: rentang · custom: menyesuaikan
  price_type text not null check (price_type in ('fixed', 'starting', 'range', 'custom')),
  price_min integer check (price_min between 0 and 100000000),
  price_max integer check (price_max between 0 and 100000000),
  unit text not null default '' check (char_length(unit) <= 20),
  per_unit boolean not null default false,
  pekanbaru_only boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_price_shape check (
    case price_type
      when 'custom' then price_min is null and price_max is null
      when 'range' then price_min is not null and price_max is not null and price_max >= price_min
      else price_min is not null and price_max is null
    end
  ),
  constraint services_unit_shape check (not per_unit or unit <> '')
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  whatsapp text not null unique check (whatsapp ~ '^62[0-9]{8,13}$'),
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_id uuid not null references public.customers (id) on delete restrict,
  customer_name text not null,
  description text not null check (char_length(description) between 10 and 2000),
  notes text not null default '' check (char_length(notes) <= 1000),
  deadline date not null,
  status text not null default 'baru'
    check (status in ('baru', 'dikonfirmasi', 'dikerjakan', 'revisi', 'selesai', 'dibatalkan')),
  -- estimate_max null: batas atas belum diketahui (ada layanan "mulai dari" / "menyesuaikan").
  estimate_min integer not null default 0 check (estimate_min >= 0),
  estimate_max integer check (estimate_max >= estimate_min),
  pekanbaru_confirmed boolean not null default false,
  final_price integer check (final_price between 0 and 100000000),
  admin_notes text not null default '' check (char_length(admin_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
create index orders_customer_idx on public.orders (customer_id, created_at desc);

-- Harga disalin ke sini agar pesanan lama tidak berubah saat harga layanan diperbarui.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  service_id uuid references public.services (id) on delete set null,
  service_name text not null,
  price_type text not null,
  unit text not null default '',
  quantity integer not null default 1 check (quantity between 1 and 1000),
  price_min integer,
  price_max integer
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_service_idx on public.order_items (service_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  amount integer not null check (amount between 1 and 100000000),
  method text not null check (method in ('tunai', 'transfer', 'e-wallet', 'lainnya')),
  note text not null default '' check (char_length(note) <= 200),
  paid_at date not null,
  created_at timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  role text not null default '' check (char_length(role) <= 80),
  content text not null check (char_length(content) between 5 and 600),
  rating smallint not null check (rating between 1 and 5),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Selalu satu baris.
create table public.site_settings (
  id boolean primary key default true check (id),
  business_name text not null check (char_length(business_name) between 2 and 60),
  slogan text not null check (char_length(slogan) between 2 and 120),
  whatsapp text not null check (whatsapp ~ '^62[0-9]{8,13}$'),
  service_area text not null check (char_length(service_area) <= 120),
  about text not null check (char_length(about) <= 1000),
  announcement text not null default '' check (char_length(announcement) <= 160),
  orders_open boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index order_status_history_order_idx on public.order_status_history (order_id, id);

-- ---------------------------------------------------------------- fungsi

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())) $$;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

create trigger services_touch before update on public.services
  for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();
create trigger testimonials_touch before update on public.testimonials
  for each row execute function public.touch_updated_at();
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

create function public.log_order_status() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger orders_log_status after insert or update of status on public.orders
  for each row execute function public.log_order_status();

-- Satu-satunya jalan bagi pengunjung untuk membuat pesanan. Harga selalu dibaca
-- dari tabel services, jadi angka yang dikirim browser tidak pernah dipercaya.
-- Pesan error berawalan "ORDER:" aman ditampilkan ke pelanggan.
create function public.create_order(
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
  v_min bigint;
  v_max bigint;
  v_count integer;
  v_open boolean;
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
         case when s.per_unit then coalesce((e ->> 'quantity')::integer, 1) else 1 end,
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

  select sum(coalesce(i.price_min, 0)::bigint * i.quantity),
         sum(coalesce(i.price_max, i.price_min, 0)::bigint * i.quantity),
         bool_or(i.price_type in ('starting', 'custom')),
         bool_or(s.pekanbaru_only)
  into v_min, v_max, v_open, v_local
  from public.order_items i join public.services s on s.id = i.service_id
  where i.order_id = v_order;

  if v_local and not coalesce(p_pekanbaru, false) then
    raise exception 'ORDER:Tulis tangan hanya tersedia di Pekanbaru. Konfirmasi lokasimu dulu.';
  elsif v_max > 100000000 then
    raise exception 'ORDER:Jumlah pesanan terlalu besar. Hubungi kami lewat WhatsApp.';
  end if;

  update public.orders
  set estimate_min = v_min, estimate_max = case when v_open then null else v_max end
  where id = v_order;

  return jsonb_build_object(
    'code', v_code,
    'estimate_min', v_min,
    'estimate_max', case when v_open then null else v_max end
  );
end $$;

create function public.order_stats() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.orders),
    'by_status', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                  from (select status, count(*) n from public.orders group by status) t),
    'due_soon', (select count(*) from public.orders
                 where status not in ('selesai', 'dibatalkan')
                   and deadline <= (now() at time zone 'Asia/Jakarta')::date + 2),
    'paid_this_month', (select coalesce(sum(amount), 0) from public.payments
                        where paid_at >= date_trunc('month', now() at time zone 'Asia/Jakarta')::date)
  )
$$;

-- ---------------------------------------------------------------- hak akses

alter table public.admin_users enable row level security;
alter table public.services enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;
alter table public.order_status_history enable row level security;

revoke all on public.admin_users, public.services, public.customers, public.orders,
  public.order_items, public.payments, public.testimonials, public.site_settings,
  public.order_status_history from anon, authenticated;

grant select on public.services, public.testimonials, public.site_settings to anon, authenticated;
grant insert, update, delete on public.services, public.testimonials to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.customers, public.order_items, public.order_status_history to authenticated;
grant select, delete on public.orders to authenticated;
grant update (status, final_price, admin_notes) on public.orders to authenticated;
grant select, insert, delete on public.payments to authenticated;

create policy "publik membaca layanan aktif" on public.services
  for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "admin menambah layanan" on public.services
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin mengubah layanan" on public.services
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin menghapus layanan" on public.services
  for delete to authenticated using ((select public.is_admin()));

create policy "publik membaca ulasan terbit" on public.testimonials
  for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admin menambah ulasan" on public.testimonials
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin mengubah ulasan" on public.testimonials
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin menghapus ulasan" on public.testimonials
  for delete to authenticated using ((select public.is_admin()));

create policy "publik membaca pengaturan" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admin mengubah pengaturan" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin membaca pelanggan" on public.customers
  for select to authenticated using ((select public.is_admin()));
create policy "admin membaca pesanan" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "admin mengubah pesanan" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin menghapus pesanan" on public.orders
  for delete to authenticated using ((select public.is_admin()));
create policy "admin membaca item" on public.order_items
  for select to authenticated using ((select public.is_admin()));
create policy "admin membaca riwayat" on public.order_status_history
  for select to authenticated using ((select public.is_admin()));
create policy "admin membaca pembayaran" on public.payments
  for select to authenticated using ((select public.is_admin()));
create policy "admin mencatat pembayaran" on public.payments
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin menghapus pembayaran" on public.payments
  for delete to authenticated using ((select public.is_admin()));
-- admin_users sengaja tanpa policy: hanya bisa diisi lewat SQL Editor Supabase.

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.create_order(text, text, jsonb, text, date, text, boolean) to anon, authenticated;
grant execute on function public.order_stats() to authenticated;
