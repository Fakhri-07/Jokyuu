import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome" }), a = await b.newPage(), base = "http://localhost:3100"; a.setDefaultTimeout(6000);
a.on("response", (r) => r.status() >= 400 && console.log(r.status(), r.url()));
await a.goto(base + "/pesan?layanan=pengetikan-word"); await a.getByLabel("Nama", { exact: true }).fill("Dbg"); await a.getByLabel("Nomor WhatsApp").fill("081299998888"); await a.getByLabel("Deskripsi pekerjaan").fill("uji debug pembayaran"); await a.getByLabel("Deadline").fill("2027-02-01"); await a.getByRole("button", { name: "Kirim pesanan" }).click(); const code = await a.getByText(/^JKY-/).innerText();
await a.goto(base + "/admin/login"); await a.getByLabel("Email").fill("admin@uji.test"); await a.getByLabel("Password").fill("uji-lokal"); await a.getByRole("button", { name: "Masuk" }).click();
await a.getByText(code).click(); await a.getByLabel("Jumlah (Rp)").fill("20000"); console.log("tanggal:", await a.getByLabel("Tanggal").inputValue());
await a.getByRole("button", { name: "Catat pembayaran" }).click(); await a.waitForTimeout(1500);
console.log(await a.locator("section", { hasText: "Pembayaran" }).last().innerText()); await b.close();
