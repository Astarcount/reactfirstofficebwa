import { useEffect, useState } from "react";
import { Link, Navigate, NavLink } from "react-router-dom";
import type { z } from "zod";
import { clearSession, privateClient, readSession, userSchema } from "./session";
import { problem } from "./errors";
import { Notice, Shell } from "./Common";
import { api } from "../api";
import Catalog from "./Catalog";

type Page = "profile" | "dashboard" | "cities" | "offices";

export default function PrivateArea({ page }: { page: Page }) {
  const [session] = useState(readSession);
  const [user, setUser] = useState<z.infer<typeof userSchema>>();
  const [denied, setDenied] = useState(false);
  const [exit, setExit] = useState<"expired" | "logout">();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [client] = useState(() => {
    if (!session) return;
    return privateClient(api.defaults.baseURL, session, () => {
      clearSession(session.token);
      setExit("expired");
    }, () => setDenied(true));
  });

  useEffect(() => {
    if (!session || !client) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      clearSession(session.token);
      setExit("expired");
    }, Date.parse(session.expires_at) - Date.now());
    client.get("/user", { signal: controller.signal })
      .then(({ data }) => setUser(userSchema.parse(data)))
      .catch(err => {
        if (!controller.signal.aborted) setError(problem(err).message);
      });
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [client, session]);

  if (!session || !client || exit) return <Navigate replace to="/login" state={{ expired: exit === "expired" }} />;

  async function logout() {
    if (busy || !client || !session) return;
    setBusy(true);
    setError("");
    try {
      await client.post("/logout");
      clearSession(session.token);
      setExit("logout");
    } catch {
      setError("Server belum mengonfirmasi logout. Periksa koneksi dan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  const admin = user?.role === "admin" && !denied;
  return (
    <Shell links={<>
      {admin && <NavLink to="/dashboard">Kelola</NavLink>}
      <NavLink to="/profile">Profil</NavLink>
      <button type="button" disabled={busy} onClick={logout}>{busy ? "Keluar…" : "Keluar"}</button>
    </>}>
      <Notice error={error} />
      {denied || (user && !admin && page !== "profile") ? (
        <section className="fo-profile">
          <h1>Akses terbatas</h1>
          <p role="alert">Hanya admin yang dapat mengelola katalog.</p>
          <Link to="/">Kembali ke beranda</Link>
        </section>
      ) : !user ? (
        error ? <button className="fo-btn" onClick={() => window.location.reload()}>Coba lagi</button>
          : <p role="status">Memeriksa akun…</p>
      ) : page === "profile" ? (
        <section className="fo-profile">
          <h1>Profil <em>saya.</em></h1>
          <dl>
            <dt>Nama lengkap</dt><dd>{user.name}</dd>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>Akses</dt><dd>{admin ? "Admin" : "Pelanggan"}</dd>
          </dl>
          <Link className="fo-btn fo-primary" to="/">Kembali ke beranda</Link>
        </section>
      ) : page === "dashboard" ? (
        <section className="fo-profile">
          <h1>Kelola <em>katalog.</em></h1>
          <p>Pilih data yang ingin kamu perbarui.</p>
          <div className="fo-choices">
            <Link to="/dashboard/cities">Kota <span aria-hidden="true">→</span></Link>
            <Link to="/dashboard/offices">Kantor <span aria-hidden="true">→</span></Link>
          </div>
          <Link to="/">Kembali ke beranda</Link>
        </section>
      ) : <Catalog client={client} kind={page} />}
    </Shell>
  );
}
