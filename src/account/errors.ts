import axios from "axios";
import { isKeyError } from "./session";

export type Problem = { message: string; fields?: Record<string, string> };

const messages: Record<number, string> = {
  401: "Email atau kata sandi salah.",
  403: "Akses ditolak. Periksa kembali hak akses akunmu.",
  404: "Data atau layanan yang diminta tidak ditemukan. Muat ulang halaman.",
  405: "Layanan belum mendukung tindakan ini. Periksa versi API.",
  413: "Ukuran unggahan melebihi batas server.",
  429: "Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.",
};

const fields: Record<string, string> = {
  email: "Periksa alamat email.",
  password: "Periksa kata sandi dan konfirmasinya.",
  name: "Periksa nama yang dimasukkan.",
  photo: "Gunakan foto JPG, PNG, atau WebP maksimal 5 MB.",
  thumbnail: "Gunakan foto JPG, PNG, atau WebP maksimal 5 MB.",
  address: "Periksa alamat kantor.",
  about: "Periksa deskripsi kantor.",
  price: "Masukkan harga yang valid.",
  duration: "Masukkan durasi dalam hari.",
  rating: "Gunakan nilai 0 sampai 5 dengan maksimal satu angka desimal.",
  city_id: "Pilih kota yang masih tersedia.",
  is_open: "Periksa status buka.",
  is_full_booked: "Periksa status ketersediaan.",
  is_popular: "Periksa status populer.",
};

function validation(field: string, message: string) {
  if (field === "email" && /taken|terdaftar|digunakan/i.test(message)) return "Email sudah terdaftar. Silakan masuk.";
  if (field === "name" && /slug|taken|digunakan/i.test(message)) return "Gunakan nama lain yang unik dan memuat huruf atau angka.";
  if (field === "city") return "Kota masih memiliki kantor aktif. Pindahkan kantornya terlebih dahulu.";
  if (field === "office_space") return "Kantor dengan riwayat booking tidak dapat dihapus.";
  return fields[field] || "Periksa kembali data yang dikirim.";
}

export function problem(error: unknown): Problem {
  if (!axios.isAxiosError(error)) return { message: "Format data dari server tidak sesuai. Periksa versi API." };
  if (isKeyError(error)) return { message: "Kunci API katalog tidak valid. Hubungi pengelola server." };
  if (!error.response) return { message: "Server tidak dapat dijangkau. Periksa koneksi dan muat ulang data." };
  const { status, data } = error.response;
  if (status === 422) {
    const errors: Record<string, string> = {};
    for (const [key, value] of Object.entries(data?.errors ?? {})) {
      const msg = validation(key, Array.isArray(value) ? String(value[0]) : "");
      if (!Object.hasOwn(fields, key)) return { message: msg };
      errors[key] = msg;
    }
    return { message: "Periksa kembali isian formulir.", fields: errors };
  }
  return { message: messages[status] ?? "Server mengalami gangguan. Muat ulang data sebelum mencoba lagi." };
}
