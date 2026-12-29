import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: "application/json" },
});

export function storageUrl(path?: string | null) {
  if (!path) return "/assets/images/thumbnails/thumbnail-details-4.png";
  if (/^https?:\/\//i.test(path)) return path;
  return import.meta.env.VITE_STORAGE_URL + path.replace(/^\/?(storage\/)?/, "");
}
