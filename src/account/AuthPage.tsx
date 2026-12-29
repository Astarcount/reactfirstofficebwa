import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { api } from "../api";
import lounge from "../assets/browse/office-lounge.jpg";
import { Field, Notice, Shell } from "./Common";
import { loginSchema, readSession, saveSession, userSchema } from "./session";
import { problem, type Problem } from "./errors";

function Password({ confirm = false, register, error }: {
  confirm?: boolean; register: boolean; error?: string;
}) {
  const [show, setShow] = useState(false);
  const name = confirm ? "password_confirmation" : "password";
  const label = confirm ? "Konfirmasi kata sandi" : "Kata sandi";
  return (
    <Field name={name} label={label} error={error}>
      <div className="fo-password">
        <input id={name} name={name} type={show ? "text" : "password"} required
          aria-invalid={!!error} autoComplete={register ? "new-password" : "current-password"}
          placeholder={register ? (confirm ? "Ulangi kata sandi" : "Minimal 8 karakter") : "Kata sandi kamu"} />
        <button type="button" aria-controls={name} aria-pressed={show}
          aria-label={"Tampilkan " + label.toLowerCase()} onClick={() => setShow(!show)}>
          {show ? "Sembunyikan" : "Lihat"}
        </button>
      </div>
    </Field>
  );
}

export default function AuthPage({ register = false }: { register?: boolean }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Problem>();
  const [existingSession] = useState(readSession);
  if (existingSession) return <Navigate replace to="/profile" />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirmation = form.get("password_confirmation");
    const errors: Record<string, string> = {};
    if (register && !name) errors.name = "Masukkan nama lengkap.";
    if (!z.email().safeParse(email).success) errors.email = "Masukkan alamat email yang valid.";
    if (!password) errors.password = "Masukkan kata sandi.";
    if (register) {
      if ([...password].length < 8) errors.password = "Gunakan minimal 8 karakter.";
      if (new TextEncoder().encode(password).length > 72) errors.password = "Kata sandi melebihi 72 byte.";
      if (confirmation !== password) errors.password_confirmation = "Kedua kata sandi harus sama.";
    }
    if (Object.keys(errors).length) {
      setError({ message: "Periksa kembali isian formulir.", fields: errors });
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      if (register) {
        const { data } = await api.post("/register", { name, email, password, password_confirmation: confirmation }, { timeout: 15000 });
        userSchema.parse(data?.user);
        navigate("/login", { replace: true, state: { registered: true } });
        return;
      }
      const { data } = await api.post("/login", { email, password }, { timeout: 15000 });
      const session = loginSchema.parse(data);
      try {
        saveSession(session);
      } catch {
        setBusy(false);
        setError({ message: "Aktifkan penyimpanan sesi di browser untuk masuk." });
        return;
      }
      navigate(session.user.role === "admin" ? "/dashboard" : "/profile", { replace: true });
    } catch (err) {
      setError(problem(err));
      setBusy(false);
    }
  }

  const fields = error?.fields;
  return (
    <Shell>
      <section className="fo-auth">
        <div>
          <h1>{register ? <>Buat <em>akun.</em></> : <>Selamat <em>datang.</em></>}</h1>
          <p>{register ? "Daftar sebagai pelanggan FirstOffice." : "Masuk ke akun FirstOffice kamu."}</p>
          {state?.registered && <p className="fo-success" role="status">Akun berhasil dibuat. Silakan masuk.</p>}
          {state?.expired && <p role="status">Sesi berakhir. Silakan masuk kembali.</p>}
          <form noValidate onSubmit={submit}>
            <fieldset disabled={busy}>
              {register && <Field label="Nama lengkap" name="name" error={fields?.name}>
                <input id="name" name="name" required maxLength={255} autoComplete="name" placeholder="Nama lengkap kamu" />
              </Field>}
              <Field label="Email" name="email" error={fields?.email}>
                <input type="email" id="email" name="email" aria-invalid={!!fields?.email}
                  autoComplete="username" maxLength={255} required placeholder="nama@contoh.id" />
              </Field>
              <Password register={register} error={fields?.password} />
              {register && <Password register confirm error={fields?.password_confirmation} />}
              <Notice error={error?.message} />
              <button type="submit" className="fo-btn fo-primary">{busy ? "Memproses…" : register ? "Buat akun" : "Masuk"}</button>
            </fieldset>
          </form>
          <p>{register ? "Sudah punya akun? " : "Belum punya akun? "}
            <Link to={register ? "/login" : "/register"}>{register ? "Masuk" : "Daftar sekarang"}</Link>
          </p>
        </div>
        <img src={lounge} alt="" />
      </section>
    </Shell>
  );
}
