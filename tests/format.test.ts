import { describe, expect, it } from "vitest";
import { displayPhone, finalPriceLabel, normalizePhone, priceLabel, rateLabel, startingPrice } from "@/lib/format";
import { fileProblem, storedName } from "@/lib/order-files";
import { missingDetails } from "@/lib/order-details";
import type { Category, PriceType, Service } from "@/lib/types";

const item = (price_type: PriceType, price_min: number | null, price_max: number | null = null, per_unit = false) =>
  ({ price_type, price_min, price_max, per_unit });

describe("harga", () => {
  it("label", () => {
    expect(priceLabel(item("fixed", 3500))).toBe("Rp3.500");
    expect(priceLabel(item("fixed", 0))).toBe("Gratis");
    expect(priceLabel(item("range", 15000, 25000))).toBe("Rp15.000–Rp25.000");
    expect(priceLabel(item("starting", 15000))).toBe("Mulai Rp15.000");
    expect(priceLabel(item("custom", null))).toBe("Hubungi Admin untuk Harga");
  });
  it("harga mulai per kategori", () => {
    const service = (min: number, unit = "") => ({ ...item("fixed", min, null, unit !== ""), unit });
    expect(startingPrice([service(5000), service(0), service(1000, "halaman")])).toBe("Mulai Rp1.000/halaman");
    expect(startingPrice([service(10000)])).toBe("Rp10.000");
    expect(startingPrice([service(0)])).toBe("Hubungi Admin untuk Harga");
  });
  it("tarif satuan dan harga akhir", () => {
    expect(rateLabel({ ...item("fixed", 2000), unit: "slide" })).toBe("Rp2.000/slide");
    expect(rateLabel({ ...item("starting", 15000), unit: "" })).toBe("Mulai Rp15.000");
    expect(finalPriceLabel(null)).toBe("Belum ditentukan");
    expect(finalPriceLabel(25000)).toBe("Rp25.000");
  });
});

it("nomor WhatsApp", () => {
  for (const v of ["0822 7842 1308", "+62 822-7842-1308", "82278421308"]) expect(normalizePhone(v)).toBe("6282278421308");
  for (const v of ["", "123", "+1 202 555 0100"]) expect(normalizePhone(v)).toBeNull();
  expect(displayPhone("6282278421308")).toBe("0822 7842 1308");
});

it("file bahan tugas", () => {
  expect(fileProblem({ name: "Tugas.PDF", size: 10 })).toBe("");
  for (const f of [{ name: "virus.exe", size: 10 }, { name: "x.svg", size: 10 }, { name: "tanpa", size: 10 }, { name: "a.pdf", size: 11 * 1024 * 1024 }, { name: "a.pdf", size: 0 }])
    expect(fileProblem(f)).not.toBe("");
  expect(storedName("Tugas Akhir (1).pdf", 0)).toBe("1-Tugas_Akhir_1_.pdf");
  expect(storedName("../../ä.DOCX", 1)).toMatch(/^[A-Za-z0-9._-]+$/);
  expect(storedName("x".repeat(300) + ".pdf", 4).length).toBeLessThan(100);
});

it("pertanyaan khusus CV dan tugas sekolah wajib dijawab dengan pilihan yang ada", () => {
  const service = (id: string, category: Category) => ({ id, category }) as Service;
  const all = [service("a", "cv"), service("b", "tugas-sekolah"), service("c", "dokumen")];
  const missing = (items: unknown) => missingDetails(items, all).map((m) => m.field.key);
  expect(missing([{ service_id: "a" }, { service_id: "b", details: { jenjang: "TK", mapel: " " } }, { service_id: "c" }])).toEqual(["tujuan", "jenjang", "mapel", "bantuan"]);
  expect(missing([{ service_id: "a", details: { tujuan: "Magang" } }, { service_id: "b", details: { jenjang: "SMK", mapel: "Biologi", bantuan: "PowerPoint" } }])).toEqual([]);
  expect(missing(null)).toEqual([]);
});
