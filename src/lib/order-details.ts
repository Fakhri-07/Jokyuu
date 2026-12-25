import { DETAIL_FIELDS, type DetailField } from "./content";
import type { Service } from "./types";

/** Nama error sebuah pertanyaan tambahan di form. */
export const detailKey = (service: Pick<Service, "id">, field: DetailField) => `${service.id}:${field.key}`;

/** Pertanyaan tambahan yang belum dijawab dengan benar, untuk layanan yang dipilih. */
export function missingDetails(items: unknown, services: Service[]) {
  if (!Array.isArray(items)) return [];
  return items.flatMap((item) => {
    const service = services.find((s) => s.id === item?.service_id);
    return (service && DETAIL_FIELDS[service.category] || [])
      .filter(({ key, options }) => {
        const answer = String(item.details?.[key] ?? "").trim();
        return options ? !options.includes(answer) : answer === "";
      })
      .map((field) => ({ service: service!, field }));
  });
}
