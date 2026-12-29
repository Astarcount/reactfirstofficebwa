import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError } from "axios";
import {
  clearSession, loginSchema, privateClient, readSession, saveSession, userSchema,
} from "../src/account/session.ts";

function temporary() {
  return { token: crypto.randomUUID(), expires_at: new Date(Date.now() + 60000).toISOString() };
}

test("profil harus memuat role yang dikenali dan login harus menggunakan Bearer", () => {
  const user = { id: 1, name: "Uji", email: "uji@example.test", role: "customer" };
  assert.equal(userSchema.safeParse({ ...user, role: "owner" }).success, false);
  assert.equal(loginSchema.safeParse({ ...temporary(), user, token_type: "Bearer" }).success, true);
  assert.equal(loginSchema.safeParse({ ...temporary(), user }).success, false);
});

test("sesi hanya menyimpan token dan waktu, lalu menghapus kredensial kedaluwarsa", t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  });
  const session = temporary();
  saveSession({ ...session, user: { role: "admin" }, password: "ignored" });
  assert.deepEqual(JSON.parse([...storage.values()][0]), session);
  clearSession("stale");
  assert.deepEqual(readSession(), session);
  clearSession(session.token);
  assert.equal(readSession(), null);
  saveSession({ ...session, expires_at: new Date(0).toISOString() });
  assert.equal(readSession(), null);
  assert.equal(storage.size, 0);
});

test("401 kunci kantor, 401 token, dan 403 akses menghasilkan tindakan berbeda", async () => {
  const events = [];
  const session = temporary();
  const client = privateClient("/api", session, () => events.push("keluar"), () => events.push("tolak"));
  async function fail(status, message) {
    const adapter = async config => {
      assert.equal(config.headers.Authorization, "Bearer " + session.token);
      throw new AxiosError("Simulasi", undefined, config, undefined, { status, data: { message } });
    };
    await assert.rejects(client.get("/cities", { adapter }), AxiosError);
  }
  await fail(401, "API key tidak ada atau tidak valid.");
  assert.deepEqual(events, []);
  await fail(403, "Hanya admin yang dapat mengubah katalog.");
  await fail(401, "Unauthenticated.");
  assert.deepEqual(events, ["tolak", "keluar"]);
});
