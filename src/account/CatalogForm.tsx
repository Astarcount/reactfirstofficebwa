import { storageUrl } from "../api";
import { Field } from "./Common";
import { imageOf, type City, type Entry, type Kind } from "./catalogData";

type Props = {
  kind: Kind;
  item?: Entry;
  cities: City[];
  errors?: Record<string, string>;
};

export default function CatalogForm({ kind, item, cities, errors = {} }: Props) {
  const city = kind === "cities";
  const office = item && "price" in item ? item : undefined;
  const photo = city ? "photo" : "thumbnail";
  return (
    <>
      <Field label={city ? "Nama kota" : "Nama kantor"} name="name" error={errors.name}>
        <input name="name" id="name" maxLength={255} defaultValue={item?.name} required />
      </Field>
      {!city && <>
        <Field name="city_id" label="Kota" error={errors.city_id}>
          <select id="city_id" name="city_id" required defaultValue={office?.city?.id ?? ""}>
            <option value="">{cities.length ? "Pilih kota" : "Tambahkan kota terlebih dahulu"}</option>
            {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field name="address" label="Alamat" error={errors.address}>
          <input name="address" id="address" required maxLength={255} defaultValue={office?.address ?? ""} />
        </Field>
        <Field name="about" label="Deskripsi" error={errors.about}>
          <textarea name="about" id="about" required rows={3} defaultValue={office?.about ?? ""} />
        </Field>
        <div className="fo-numbers">
          <Field name="price" label="Harga (Rp)" error={errors.price}>
            <input type="number" min="1" name="price" id="price" required defaultValue={office?.price} />
          </Field>
          <Field name="duration" label="Durasi (hari)" error={errors.duration}>
            <input type="number" min="1" name="duration" id="duration" required defaultValue={office?.duration} />
          </Field>
          <Field name="rating" label="Rating (opsional)" error={errors.rating}>
            <input inputMode="decimal" name="rating" id="rating" placeholder="0–5" defaultValue={office?.rating ?? ""} />
          </Field>
        </div>
        <div className="fo-flags">
          {([
            ["is_open", "Buka", office?.is_open ?? true],
            ["is_full_booked", "Penuh", office?.is_full_booked],
            ["is_popular", "Populer", office?.is_popular],
          ] as const).map(([name, label, checked]) =>
            <label key={name}><input type="checkbox" name={name} defaultChecked={checked} />{label}
              {errors[name] && <small className="fo-error">{errors[name]}</small>}
            </label>)}
        </div>
      </>}
      <Field name={photo} label={city ? "Foto kota" : "Foto utama"} error={errors[photo]}>
        {item && <img className="fo-thumb" src={storageUrl(imageOf(item))} alt="Foto saat ini" />}
        <input type="file" id={photo} name={photo} accept="image/jpeg,image/png,image/webp" required={!item} />
        <small>JPG, PNG atau WebP, maksimal 5 MB.{item && " Kosongkan untuk tetap memakai foto saat ini."}</small>
      </Field>
    </>
  );
}
