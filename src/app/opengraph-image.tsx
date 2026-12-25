import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/data";
import { displayPhone } from "@/lib/format";

export const alt = "Jokyuu.Tugas, Teman Saat Deadline Menyerang!";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const s = await getSettings();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#fbf4ee", background: "linear-gradient(130deg, #150a22 45%, #5e3a8c)" }}>
        <div style={{ fontSize: 40, color: "#cdb2f0" }}>{s.business_name}</div>
        <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -4, maxWidth: 1000 }}>{s.slogan}</div>
        <div style={{ fontSize: 34 }}>{`WhatsApp ${displayPhone(s.whatsapp)}`}</div>
      </div>
    ),
    size,
  );
}
