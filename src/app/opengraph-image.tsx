import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/data";
import { displayPhone } from "@/lib/format";

export const alt = "Maskot Jokyuu.Tugas: Teman Saat Deadline Menyerang!";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const s = await getSettings();
  const mascot = await readFile(join(process.cwd(), "public/images/mascots/mascot-welcome.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 70px", color: "#33204c", background: "#f1e9fd" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div style={{ fontSize: 44, color: "#5b3a94" }}>{s.business_name}</div>
          <div style={{ fontSize: 82, lineHeight: 1.05, letterSpacing: -3, margin: "24px 0 36px" }}>{s.slogan}</div>
          <div style={{ fontSize: 32 }}>{`WhatsApp ${displayPhone(s.whatsapp)}`}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse tidak mendukung next/image */}
        <img src={`data:image/png;base64,${mascot}`} alt="" width={444} height={529} />
      </div>
    ),
    size,
  );
}
