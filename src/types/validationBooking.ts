import { z } from "zod";

const phoneNumber = z.string().trim()
  .regex(/^\+?[0-9]{9,15}$/, "Masukkan nomor HP yang terdiri dari 9–15 digit.");

// The Laravel project uses UTC for its after_or_equal:today rule.
export function bookingToday() {
  return new Date().toISOString().slice(0, 10);
}

export const bookingSchema = z.object({
  name: z.string().trim().min(1, "Masukkan nama lengkap.").max(255, "Nama maksimal 255 karakter."),
  phone_number: phoneNumber.refine(
    (value) => value.replace(/^\+/, "").replace(/^0/, "62").length <= 15,
    "Nomor WhatsApp maksimal 15 digit termasuk kode negara.",
  ),
  started_at: z.iso.date("Pilih tanggal mulai yang valid.")
    .refine((value) => value >= bookingToday(), "Tanggal mulai paling awal hari ini."),
  office_space_id: z.number().int().positive(),
  total_amount: z.number().int().positive(),
});

export const viewBookingSchema = z.object({
  booking_trx_id: z.string().trim()
    .min(1, "Masukkan kode booking.")
    .max(30, "Kode booking maksimal 30 karakter."),
  phone_number: phoneNumber,
});

// Laravel can serialize numeric fields as strings and dates as ISO timestamps.
const numeric = z.union([z.number(), z.string().trim().min(1)]).pipe(z.coerce.number());
const positiveInteger = numeric.pipe(z.number().int().positive());
const date = z.string().transform((value) => value.slice(0, 10)).pipe(z.iso.date());
const flag = z.union([z.boolean(), z.literal([0, 1, "0", "1", "false", "true"])])
  .transform((value) => value === true || value === 1 || value === "1" || value === "true");

const officeInfo = z.object({
  name: z.string(),
  slug: z.string().nullish(),
  thumbnail: z.string().nullish(),
  thumbnail_url: z.string().nullish(),
  address: z.string().nullish(),
  city: z.object({ name: z.string().trim().min(1) }).nullish().catch(null),
});

const bookingOfficeSchema = officeInfo.extend({
  id: positiveInteger,
  duration: positiveInteger,
  price: positiveInteger,
  is_open: flag.optional(),
  is_full_booked: flag.optional(),
});

export function createBookingQuote(data: unknown) {
  const parsed = bookingOfficeSchema.safeParse(data);
  if (!parsed.success) throw new Error("Data kantor tidak lengkap atau tidak valid.");
  const office = parsed.data;
  if (office.is_open === false || office.is_full_booked) {
    throw new Error("Kantor ini tidak tersedia. Silakan pilih kantor lain.");
  }

  // Keep total_amount positive, even for small test prices.
  const maxCode = Math.min(999, office.price - 1);
  if (maxCode < 100) throw new Error("Harga kantor terlalu rendah untuk kode unik.");
  const uniqueCode = 100 + Math.floor(Math.random() * (maxCode - 99));
  return { office, uniqueCode, totalAmount: office.price - uniqueCode };
}

export const bookingDetailsSchema = z.object({
  booking_trx_id: z.string().min(1),
  name: z.string().min(1),
  phone_number: z.string().min(1),
  started_at: date,
  ended_at: date,
  duration: positiveInteger,
  total_amount: numeric.pipe(z.number().nonnegative()),
  is_paid: flag,
  office: officeInfo.nullish(),
});
