import { describe, expect, it } from "vitest";
import { displayPhone, estimate, estimateLabel, normalizePhone, priceLabel, startingPrice } from "@/lib/format";
import type { PriceType } from "@/lib/types";

const item = (price_type: PriceType, price_min: number | null, price_max: number | null = null, quantity = 1, per_unit = false) =>
  ({ price_type, price_min, price_max, quantity, per_unit });

describe("harga", () => {
  it("label", () => {
    expect(priceLabel(item("fixed", 3500))).toBe("Rp3.500");
    expect(priceLabel(item("fixed", 0))).toBe("Gratis");
    expect(priceLabel(item("range", 15000, 25000))).toBe("Rp15.000–Rp25.000");
    expect(priceLabel(item("starting", 15000))).toBe("Mulai Rp15.000");
    expect(priceLabel(item("custom", null))).toBe("Menyesuaikan");
  });
  it("harga mulai per kategori", () => {
    const service = (min: number, unit = "") => ({ ...item("fixed", min, null, 1, unit !== ""), unit });
    expect(startingPrice([service(5000), service(0), service(1000, "halaman")])).toBe("Mulai Rp1.000/halaman");
    expect(startingPrice([service(10000)])).toBe("Rp10.000");
    expect(startingPrice([service(0)])).toBe("Menyesuaikan");
  });
  it("estimasi", () => {
    expect(estimateLabel(estimate([item("fixed", 1000, null, 12, true), item("fixed", 5000, null, 9)]))).toBe("Rp17.000");
    expect(estimateLabel(estimate([item("range", 15000, 25000), item("fixed", 2000, null, 5, true)]))).toBe("Rp25.000–Rp35.000");
    expect(estimateLabel(estimate([item("custom", null), item("starting", 15000)]))).toBe("Mulai Rp15.000");
    expect(estimateLabel(estimate([item("custom", null)]))).toBe("Menyesuaikan");
  });
});

it("nomor WhatsApp", () => {
  for (const v of ["0822 7842 1308", "+62 822-7842-1308", "82278421308"]) expect(normalizePhone(v)).toBe("6282278421308");
  for (const v of ["", "123", "+1 202 555 0100"]) expect(normalizePhone(v)).toBeNull();
  expect(displayPhone("6282278421308")).toBe("0822 7842 1308");
});
