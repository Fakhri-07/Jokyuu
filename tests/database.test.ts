import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

const ADMIN = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
const db = new PGlite();

/** Tiruan minimal dari hal yang sudah disediakan Supabase. */
const SUPABASE = `
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
`;

async function as(role: "anon" | "authenticated" | "postgres", uid = "") {
  await db.exec(`reset role; select set_config('request.uid', '${uid}', false); set role ${role};`);
}
const rows = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows;

const ids: Record<string, string> = {};
type Input = { name?: string; wa?: string; items?: unknown; desc?: string; deadline?: string; pku?: boolean; from?: string | null };
async function order(input: Input = {}) {
  const items = input.items ?? [{ service_id: ids["pengetikan-word"], quantity: 12 }];
  const [row] = await rows<{ r: { id: string; code: string } }>(
    `select public.create_order($1, $2, $3::jsonb, $4, coalesce($5::date, (now() at time zone 'Asia/Jakarta')::date + 3), '', $6, $7) r`,
    [input.name ?? "Budi", input.wa ?? "0812-3456-7890", JSON.stringify(items),
     input.desc ?? "Ketik ulang catatan kuliah", input.deadline ?? null, input.pku ?? false, input.from === undefined ? "Universitas Riau" : input.from],
  );
  return row.r;
}

beforeAll(async () => {
  await db.exec(SUPABASE);
  for (const f of readdirSync("supabase/migrations").sort())
    await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`insert into auth.users values ('${ADMIN}', 'a@x.id'), ('${OTHER}', 'b@x.id');
    insert into admin_users (user_id) values ('${ADMIN}');`);
  for (const s of await rows<{ id: string; slug: string }>("select id, slug from services")) ids[s.slug] = s.id;
});
beforeEach(async () => {
  await db.exec("reset role; begin");
});
afterEach(async () => {
  await db.exec("rollback; reset role");
});

describe("create_order", () => {
  it("menyimpan pesanan tanpa menghitung harga", async () => {
    await as("anon");
    const r = await order({ items: [
      { service_id: ids["pengetikan-word"], quantity: 12, price_min: 1 },
      { service_id: ids["pembuatan-cover"], quantity: 99 },
    ] });
    expect(r.code).toMatch(/^JKY-\d{6}-[0-9A-F]{5}$/);
    await as("postgres");
    const [o] = await rows("select o.id, status, final_price, estimate_min, c.whatsapp from orders o join customers c on c.id = customer_id");
    expect(o).toEqual({ id: r.id, status: "menunggu", final_price: null, estimate_min: 0, whatsapp: "6281234567890" });
    expect(await rows("select service_name, price_min, quantity from order_items order by price_min")).toEqual([
      { service_name: "Pengetikan Word", price_min: 1000, quantity: 12 }, { service_name: "Pembuatan cover", price_min: 5000, quantity: null },
    ]);
    expect(await rows("select status from order_status_history")).toEqual([{ status: "menunggu" }]);
  });

  it("menyimpan institusi dan jawaban khusus CV serta tugas sekolah", async () => {
    await as("anon");
    const sekolah = { jenjang: "SMA", mapel: "Biologi", bantuan: "Latihan soal dan pembahasan" };
    await order({ from: " SMA Negeri 1 Pekanbaru ", items: [
      { service_id: ids["pembuatan-cv"], details: { tujuan: "Magang" } }, { service_id: ids["bantuan-tugas-sekolah"], details: sekolah },
    ] });
    await order({ from: null });
    await as("authenticated", ADMIN);
    expect(await rows("select institution, final_price from orders order by institution desc")).toEqual([
      { institution: "SMA Negeri 1 Pekanbaru", final_price: null }, { institution: "", final_price: null },
    ]);
    expect(await rows("select service_name, price_type, price_min, details from order_items order by service_name")).toMatchObject([
      { service_name: "Bantuan Tugas Sekolah", price_type: "starting", price_min: 5000, details: sekolah },
      { service_name: "Pembuatan CV", price_type: "starting", price_min: 5000, details: { tujuan: "Magang" } },
      { service_name: "Pengetikan Word", details: {} },
    ]);
  });

  it("jumlah halaman boleh dikosongkan", async () => {
    await as("anon");
    await order({ items: [{ service_id: ids["penyusunan-makalah"], quantity: null }] });
    await as("postgres");
    expect(await rows("select quantity from order_items")).toEqual([{ quantity: null }]);
  });

  it("tulis tangan wajib konfirmasi Pekanbaru", async () => {
    await as("anon");
    const items = [{ service_id: ids["tulis-double-folio"], quantity: 10 }];
    expect(await order({ items, pku: true })).toHaveProperty("code");
    await expect(order({ items })).rejects.toThrow(/ORDER:Tulis tangan/);
  });

  it.each<[string, () => Input, RegExp]>([
    ["nama kosong", () => ({ name: " " }), /Nama/],
    ["institusi kosong", () => ({ from: " " }), /Universitas/],
    ["jawaban bukan objek", () => ({ items: [{ service_id: ids["pembuatan-cv"], details: "x" }] }), /tidak valid/],
    ["jawaban terlalu panjang", () => ({ items: [{ service_id: ids["pembuatan-cv"], details: { a: "x".repeat(2000) } }] }), /tidak valid/],
    ["nomor salah", () => ({ wa: "12345" }), /WhatsApp/],
    ["deskripsi pendek", () => ({ desc: "x" }), /Deskripsi/],
    ["deadline lampau", () => ({ deadline: "2020-01-01" }), /masa lalu/],
    ["tanpa layanan", () => ({ items: [] }), /minimal satu/],
    ["id bukan uuid", () => ({ items: [{ service_id: "abc" }] }), /tidak valid/],
    ["layanan tak dikenal", () => ({ items: [{ service_id: OTHER }] }), /tidak tersedia/],
    ["jumlah nol", () => ({ items: [{ service_id: ids["pembuatan-ppt"], quantity: 0 }] }), /tidak tersedia/],
    ["jumlah pecahan", () => ({ items: [{ service_id: ids["pembuatan-ppt"], quantity: 1.5 }] }), /tidak valid/],
    ["layanan ganda", () => ({ items: [{ service_id: ids["pembuatan-ppt"] }, { service_id: ids["pembuatan-ppt"] }] }), /tidak tersedia/],
  ])("menolak %s", async (_label, input, message) => {
    await as("anon");
    await expect(order(input())).rejects.toThrow(message);
  });

  it("menolak saat pemesanan ditutup atau layanan nonaktif", async () => {
    await db.exec("update services set is_active = false where slug = 'pengetikan-word'; savepoint a");
    await as("anon");
    await expect(order()).rejects.toThrow(/tidak tersedia/);
    await db.exec("rollback to a; reset role; update site_settings set orders_open = false");
    await as("anon");
    await expect(order()).rejects.toThrow(/ditutup/);
  });

  it("membatasi 5 pesanan per jam per nomor", async () => {
    await as("anon");
    for (let i = 0; i < 5; i++) await order();
    await order({ wa: "081200000000" });
    await expect(order({ wa: "+62 812 3456 7890" })).rejects.toThrow(/Terlalu banyak/);
  });
});

describe("hak akses", () => {
  const PRIVATE = ["orders", "customers", "order_items", "payments", "order_status_history", "admin_users"];

  it.each(PRIVATE)("anon tidak bisa membaca %s", async (table) => {
    await as("anon");
    await expect(rows(`select * from ${table}`)).rejects.toThrow(/permission denied/);
  });

  it.each([
    "insert into orders (code) values ('x')",
    "update services set price_min = 1",
    "delete from services",
    "update site_settings set slogan = 'x'",
    "insert into testimonials (name, content, rating) values ('ab', 'bagus', 5)",
    "select order_stats()",
  ])("anon ditolak: %s", async (sql) => {
    await as("anon");
    await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
  });

  it("anon hanya melihat layanan aktif dan ulasan terbit", async () => {
    await db.exec(`update services set is_active = false where slug = 'poster-sederhana';
      insert into testimonials (name, content, rating, is_published) values ('Ani', 'Rapi sekali', 5, true), ('Edo', 'Draf saja', 4, false)`);
    await as("anon");
    expect(await rows("select id from services")).toHaveLength(14);
    expect(await rows("select name from testimonials")).toEqual([{ name: "Ani" }]);
  });

  it("pengguna login yang bukan admin tidak mendapat apa pun", async () => {
    await as("anon");
    await order();
    await as("authenticated", OTHER);
    for (const t of ["orders", "customers", "order_items", "payments", "order_status_history"])
      expect(await rows(`select * from ${t}`)).toEqual([]);
    expect((await db.query("update services set price_min = 1 where price_min is not null")).affectedRows).toBe(0);
    expect((await db.query("update site_settings set slogan = 'xx'")).affectedRows).toBe(0);
    await expect(db.exec(`insert into admin_users (user_id) values ('${OTHER}')`)).rejects.toThrow(/permission denied/);
  });

  it("admin mengelola pesanan, harga, pembayaran, dan riwayat tercatat", async () => {
    await as("anon");
    await order();
    await as("authenticated", ADMIN);
    await db.exec(`update orders set status = 'diproses', final_price = 12000;
      insert into payments (order_id, amount, method, paid_at) select id, 12000, 'tunai', (now() at time zone 'Asia/Jakarta')::date from orders;
      update services set price_min = 1500 where slug = 'pengetikan-word'`);
    expect(await rows("select status, changed_by from order_status_history order by id")).toEqual([
      { status: "menunggu", changed_by: null }, { status: "diproses", changed_by: ADMIN },
    ]);
    const [{ s }] = await rows<{ s: unknown }>("select order_stats() s");
    expect(s).toMatchObject({ total: 1, by_status: { diproses: 1 }, paid_this_month: 12000 });
    // Pesanan lama tetap memakai harga lama.
    expect(await rows("select price_min from order_items")).toEqual([{ price_min: 1000 }]);
  });

  it("pendapatan hanya dari pesanan selesai yang sudah berharga", async () => {
    await as("anon");
    const made: string[] = [];
    for (let i = 0; i < 5; i++) made.push((await order()).id);
    await as("authenticated", ADMIN);
    const set = (i: number, status: string, price: number | null) => rows("update orders set status = $2, final_price = $3 where id = $1", [made[i], status, price]);
    await set(0, "selesai", 20000);
    await set(1, "selesai", 15000);
    await set(2, "selesai", null);
    await set(3, "diproses", 50000);
    await set(4, "dibatalkan", 70000);
    const [{ s }] = await rows<{ s: unknown }>("select order_stats() s");
    expect(s).toMatchObject({ total: 5, revenue: 35000, by_status: { selesai: 3, diproses: 1, dibatalkan: 1 } });
    await expect(set(0, "revisi", 1)).rejects.toThrow(/orders_status_check/);
  });

  it("file hanya bisa diunggah ke pesanan sendiri yang baru, dan hanya admin yang membacanya", async () => {
    await as("anon");
    const { id } = await order();
    const upload = (name: string) => rows("insert into storage.objects (bucket_id, name) values ('order-files', $1)", [name]);
    for (let i = 0; i < 5; i++) await upload(`${id}/${i}-tugas.pdf`);
    expect(await rows("select name from storage.objects")).toEqual([]);
    await as("authenticated", OTHER);
    expect(await rows("select name from storage.objects")).toEqual([]);
    await as("authenticated", ADMIN);
    expect(await rows("select name from storage.objects")).toHaveLength(5);
    await as("anon");
    await db.exec("savepoint a");
    for (const name of [`${id}/6-lebih.pdf`, `${OTHER}/1-x.pdf`, "x.pdf", `${id}/../x.pdf`]) {
      await expect(upload(name)).rejects.toThrow(/row-level security/);
      await db.exec("rollback to a");
    }
    await as("postgres");
    await db.exec("delete from storage.objects; update orders set created_at = now() - interval '31 minutes'");
    await as("anon");
    await expect(upload(`${id}/1-telat.pdf`)).rejects.toThrow(/row-level security/);
  });
});

it("migrasi mengubah status lama tanpa menghapus pesanan", async () => {
  const old = new PGlite();
  await old.exec(SUPABASE);
  const files = readdirSync("supabase/migrations").sort();
  const run = (f: string) => old.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  for (const f of files.slice(0, 3)) await run(f);
  await old.exec(`insert into customers (name, whatsapp) values ('Budi', '6281234567890');
    insert into orders (code, customer_id, customer_name, description, deadline, status, estimate_min, final_price)
    select s, c.id, 'Budi', 'Pesanan lama', '2027-01-01', s, 7000, 9000 from customers c,
      unnest(array['baru', 'dikonfirmasi', 'dikerjakan', 'revisi', 'selesai', 'dibatalkan']) s`);
  for (const f of files.slice(3)) await run(f);
  const { rows: after } = await old.query("select code, status, estimate_min, final_price, institution from orders order by code");
  const keep = { estimate_min: 7000, final_price: 9000, institution: "" };
  expect(after).toEqual([
    { code: "baru", status: "menunggu", ...keep }, { code: "dibatalkan", status: "dibatalkan", ...keep }, { code: "dikerjakan", status: "diproses", ...keep },
    { code: "dikonfirmasi", status: "menunggu", ...keep }, { code: "revisi", status: "diproses", ...keep }, { code: "selesai", status: "selesai", ...keep },
  ]);
  expect((await old.query("select count(*)::int n from order_status_history")).rows).toEqual([{ n: 6 }]);
});
