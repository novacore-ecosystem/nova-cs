import type { Granularity } from "@/services/cs/cs.types";

/** Parses yyyy-mm-dd as a UTC midnight timestamp */
export function parseDate(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y!, (m ?? 1) - 1, d ?? 1);
}

/** Anchor of the period before or after the one holding `anchorIso` */
export function shiftAnchor(
  granularity: Granularity,
  anchorIso: string,
  direction: -1 | 1): string {
  const d = new Date(parseDate(anchorIso));
  if (granularity === "day") d.setUTCDate(d.getUTCDate() + direction);
  if (granularity === "week") d.setUTCDate(d.getUTCDate() + 7 * direction);
  if (granularity === "month") d.setUTCMonth(d.getUTCMonth() + direction, 1);
  if (granularity === "year")
    d.setUTCFullYear(d.getUTCFullYear() + direction, 0, 1);
  return d.toISOString().slice(0, 10);
}
