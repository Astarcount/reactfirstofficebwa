import type { Office } from "./type";

export function isPopular(value: Office["is_popular"]): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

export function parseRating(value: Office["rating"]): number | null {
  if (typeof value === "string" && /^\d+(\.\d+)?$/.test(value.trim())) {
    value = Number(value);
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 5) {
    return null;
  }
  return Math.round(value * 10) / 10;
}
