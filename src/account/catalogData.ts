import { z } from "zod";

const item = z.object({ id: z.number().int().positive(), name: z.string(), slug: z.string() });
export const citySchema = item.extend({
  photo: z.string().nullish(),
  photo_url: z.string().nullish(),
  officeSpaces_count: z.number().nullish(),
});
const officeSchema = item.extend({
  city: item.nullish(),
  thumbnail: z.string().nullish(),
  thumbnail_url: z.string().nullish(),
  address: z.string().nullish(),
  about: z.string().nullish(),
  duration: z.coerce.number().int(),
  price: z.coerce.number().int(),
  is_open: z.boolean(),
  is_full_booked: z.boolean(),
  is_popular: z.boolean(),
  rating: z.number().nullable(),
});

export const catalog = {
  cities: { title: "Kota", schema: citySchema },
  offices: { title: "Kantor", schema: officeSchema },
};
export type Kind = keyof typeof catalog;
export type City = z.infer<typeof citySchema>;
export type Office = z.infer<typeof officeSchema>;
export type Entry = City | Office;

export function imageOf(entry: Entry) {
  return "price" in entry ? entry.thumbnail || entry.thumbnail_url : entry.photo || entry.photo_url;
}

export function packet(kind: Kind, input: FormData, editing: boolean) {
  const errors: Record<string, string> = {};
  const text = (key: string) => String(input.get(key) ?? "").trim();
  const image = kind === "cities" ? "photo" : "thumbnail";
  const file = input.get(image);
  const uploaded = file instanceof File && file.size > 0;
  if (!uploaded && !editing) errors[image] = "Pilih foto terlebih dahulu.";
  if (uploaded && (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
    errors[image] = "Gunakan foto JPG, PNG, atau WebP maksimal 5 MB.";
  }
  if (!text("name")) errors.name = "Nama wajib diisi.";
  const body: Record<string, string | number | boolean | null> = { name: text("name") };
  if (kind === "offices") {
    if (!text("city_id")) errors.city_id = "Pilih kota.";
    if (!text("address")) errors.address = "Masukkan alamat kantor.";
    if (!text("about")) errors.about = "Masukkan deskripsi kantor.";
    for (const key of ["price", "duration"]) {
      const value = Number(text(key));
      if (!Number.isInteger(value) || value < 1 || value > 4294967295) {
        errors[key] = "Masukkan bilangan bulat dari 1 sampai 4.294.967.295.";
      }
      body[key] = value;
    }
    const rating = text("rating").replace(",", ".");
    if (rating && (!/^\d+(\.\d)?$/.test(rating) || Number(rating) > 5)) {
      errors.rating = "Masukkan nilai 0–5 dengan maksimal satu angka desimal.";
    }
    body.rating = rating ? Number(rating) : null;
    body.city_id = Number(text("city_id"));
    body.address = text("address");
    body.about = text("about");
    for (const key of ["is_open", "is_full_booked", "is_popular"]) body[key] = input.has(key);
  }
  if (Object.keys(errors).length) return { errors } as const;
  if (!uploaded) return { method: "patch", data: body } as const;

  // PHP parses uploaded files on POST. Laravel reads the overridden method.
  const data = new FormData();
  data.append(image, file);
  if (editing) data.append("_method", "PATCH");
  for (const [key, value] of Object.entries(body)) {
    data.append(key, typeof value === "boolean" ? String(Number(value)) : String(value ?? ""));
  }
  return { method: "post", data } as const;
}
