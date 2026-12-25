import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/layanan", "/harga", "/cara-pesan", "/tentang", "/faq", "/kontak", "/pesan"].map((path) => ({
    url: `${siteUrl}${path}`,
    priority: path === "" ? 1 : 0.7,
  }));
}
