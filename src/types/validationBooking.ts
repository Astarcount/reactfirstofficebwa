import { z } from "zod";

export const bookingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone_number: z.string().min(1, "Phone number is required"),
  started_at: z.string().refine((date) => !isNaN(Date.parse(date)), "Invalid date"),
  office_space_id: z.number().min(1, "Office space ID is required"),
});

export const viewBookingSchema = z.object({
  booking_trx_id: z.string().trim()
    .min(1, "Masukkan kode booking.")
    .max(30, "Kode booking maksimal 30 karakter."),
  phone_number: z.string().trim()
    .regex(/^\+?[0-9]{9,15}$/, "Masukkan nomor HP yang terdiri dari 9–15 digit."),
});

// Laravel can serialize numeric fields as strings and dates as ISO timestamps.
const numeric = z.union([z.number(), z.string().trim().min(1)]).pipe(z.coerce.number());
const date = z.string().transform((value) => value.slice(0, 10)).pipe(z.iso.date());

export const bookingDetailsSchema = z.object({
  booking_trx_id: z.string().min(1),
  name: z.string().min(1),
  phone_number: z.string().min(1),
  started_at: date,
  ended_at: date,
  duration: numeric.pipe(z.number().int().positive()),
  total_amount: numeric.pipe(z.number().nonnegative()),
  is_paid: z.union([z.boolean(), z.literal([0, 1, "0", "1", "false", "true"])])
    .transform((value) => value === true || value === 1 || value === "1" || value === "true"),
  office: z.object({
    name: z.string(),
    slug: z.string().nullish(),
    thumbnail: z.string().nullish(),
    thumbnail_url: z.string().nullish(),
    address: z.string().nullish(),
    city: z.object({ name: z.string().trim().min(1) }).nullish().catch(null),
  }).nullish(),
});
