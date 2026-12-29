import assert from "node:assert/strict";
import test from "node:test";
import { catalog, packet } from "../src/account/catalogData.ts";

function form(fields) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
}

const file = new File(["test"], "kantor.webp", { type: "image/webp" });
const office = {
  name: "  Kantor Uji  ", city_id: "7", address: "Jl. Contoh", about: "Ruang rapat",
  duration: "1", price: "250000", is_open: "on", rating: "0",
};

test("POST kantor mengirim foto dan tiga status sesuai multipart Laravel", () => {
  const result = packet("offices", form({ ...office, thumbnail: file }), false);
  assert.equal(result.method, "post");
  assert.equal(result.data.get("thumbnail").name, file.name);
  assert.equal(result.data.get("name"), "Kantor Uji");
  assert.equal(result.data.get("is_open"), "1");
  assert.equal(result.data.get("is_full_booked"), "0");
  assert.equal(result.data.get("is_popular"), "0");
  assert.equal(result.data.get("rating"), "0");
  assert.equal(result.data.has("_method"), false);
});

test("PATCH tanpa foto mempertahankan foto lama dan membedakan null dari rating 0", () => {
  const update = rating => packet("offices", form({ ...office, rating }), true);
  assert.equal(update("").method, "patch");
  assert.equal(update("").data.rating, null);
  assert.equal(update("0").data.rating, 0);
  assert.equal(update("4,9").data.rating, 4.9);
  assert.equal(update("").data.is_full_booked, false);
  assert.equal(update("").data.city_id, 7);
  assert.equal("thumbnail" in update("").data, false);
});

test("edit foto dengan POST dan _method PATCH untuk kota maupun kantor", () => {
  const city = packet("cities", form({ name: "Kota", photo: file }), true);
  const changed = packet("offices", form({ ...office, thumbnail: file, rating: "" }), true);
  for (const result of [city, changed]) {
    assert.equal(result.method, "post");
    assert.equal(result.data.get("_method"), "PATCH");
  }
  assert.equal(city.data.get("photo").name, file.name);
  assert.equal(changed.data.get("rating"), "");
});

test("permintaan tidak meneruskan kolom yang tidak diperlukan", () => {
  const input = form({ name: "Semarang", id: "2", slug: "lain", role: "admin" });
  assert.deepEqual(packet("cities", input, true).data, { name: "Semarang" });
});

test("tolak bidang wajib kosong, foto tidak sesuai, dan angka di luar rentang", () => {
  const wrong = new File(["test"], "x.txt", { type: "text/plain" });
  for (const photo of [wrong, new File([new Uint8Array(5242881)], "x.jpg", { type: "image/jpeg" })]) {
    assert.ok(packet("cities", form({ name: "Kota", photo }), false).errors.photo);
  }
  assert.ok(packet("cities", form({ name: "A" }), false).errors.photo);
  for (const [key, value] of Object.entries({
    city_id: "", name: " ", price: "0", duration: "1.5", rating: "4.25", address: "", about: "",
  })) {
    assert.ok(packet("offices", form({ ...office, [key]: value }), true).errors[key]);
  }
});

test("daftar kantor tidak menerima ID kosong dari respons detail", () => {
  assert.equal(catalog.offices.schema.safeParse({ id: null, name: null }).success, false);
});
