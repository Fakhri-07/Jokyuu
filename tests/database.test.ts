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
`;

async function as(role: "anon" | "authenticated" | "postgres", uid = "") {
  await db.exec(`reset role; select set_config('request.uid', '${uid}', false); set role ${role};`);
}
const rows = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows;

const ids: Record<string, string> = {};
type Input = { name?: string; wa?: string; items?: unknown; desc?: string; deadline?: string; pku?: boolean };
async function order(input: Input = {}) {
  const items = input.items ?? [{ service_id: ids["pengetikan-word"], quantity: 12 }];
  const [row] = await rows<{ r: { code: string; estimate_min: number; estimate_max: number | null } }>(
    `select public.create_order($1, $2, $3::jsonb, $4, coalesce($5::date, (now() at time zone 'Asia/Jakarta')::date + 3), '', $6) r`,
    [input.name ?? "Budi", input.wa ?? "0812-3456-7890", JSON.stringify(items),
     input.desc ?? "Ketik ulang catatan kuliah", input.deadline ?? null, input.pku ?? false],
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
  it("menghitung harga dari database dan menyimpan pesanan", async () => {
    await as("anon");
    const r = await order({ items: [
      { service_id: ids["pengetikan-word"], quantity: 12, price_min: 1 },
      { service_id: ids["pembuatan-cover"], quantity: 99 },
    ] });
    expect(r).toMatchObject({ estimate_min: 17000, estimate_max: 17000 });
    expect(r.code).toMatch(/^JKY-\d{6}-[0-9A-F]{5}$/);
    await as("postgres");
    const [o] = await rows("select status, c.whatsapp from orders o join customers c on c.id = customer_id");
    expect(o).toEqual({ status: "baru", whatsapp: "6281234567890" });
    expect(await rows("select status from order_status_history")).toEqual([{ status: "baru" }]);
  });

  it("memberi rentang untuk poster dan estimasi terbuka untuk 'mulai dari'", async () => {
    await as("anon");
    expect(await order({ items: [{ service_id: ids["poster-sederhana"] }] }))
      .toMatchObject({ estimate_min: 15000, estimate_max: 25000 });
    expect(await order({ items: [{ service_id: ids["rangkuman-materi"] }, { service_id: ids["editing-dokumen"] }] }))
      .toMatchObject({ estimate_min: 25000, estimate_max: null });
  });

  it("makalah Rp1.000/halaman, cover sendiri gratis, dibuatkan Rp5.000", async () => {
    await as("anon");
    const paper = { service_id: ids["penyusunan-makalah"], quantity: 10 };
    expect(await order({ items: [paper] })).toMatchObject({ estimate_min: 10000, estimate_max: 10000 });
    expect(await order({ items: [paper, { service_id: ids["cover-dari-pelanggan"] }] })).toMatchObject({ estimate_min: 10000, estimate_max: 10000 });
    expect(await order({ items: [paper, { service_id: ids["pembuatan-cover"] }] })).toMatchObject({ estimate_min: 15000, estimate_max: 15000 });
  });

  it("tulis tangan wajib konfirmasi Pekanbaru", async () => {
    await as("anon");
    const items = [{ service_id: ids["tulis-double-folio"], quantity: 10 }];
    expect(await order({ items, pku: true })).toMatchObject({ estimate_min: 40000 });
    await expect(order({ items })).rejects.toThrow(/ORDER:Tulis tangan/);
  });

  it.each<[string, () => Input, RegExp]>([
    ["nama kosong", () => ({ name: " " }), /Nama/],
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
    expect(await rows("select id from services")).toHaveLength(12);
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
    await db.exec(`update orders set status = 'dikerjakan', final_price = 12000;
      insert into payments (order_id, amount, method, paid_at) select id, 12000, 'tunai', (now() at time zone 'Asia/Jakarta')::date from orders;
      update services set price_min = 1500 where slug = 'pengetikan-word'`);
    expect(await rows("select status, changed_by from order_status_history order by id")).toEqual([
      { status: "baru", changed_by: null }, { status: "dikerjakan", changed_by: ADMIN },
    ]);
    const [{ s }] = await rows<{ s: unknown }>("select order_stats() s");
    expect(s).toMatchObject({ total: 1, by_status: { dikerjakan: 1 }, paid_this_month: 12000 });
    // Pesanan lama tetap memakai harga lama.
    expect(await rows("select price_min from order_items")).toEqual([{ price_min: 1000 }]);
  });
});
