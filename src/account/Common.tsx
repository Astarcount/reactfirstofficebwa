import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import "./account.css";

export function Shell({ children, links }: { children: ReactNode; links?: ReactNode }) {
  return (
    <div className="fo-account" lang="id">
      <header>
        <Link to="/" aria-label="Beranda FirstOffice"><img width="158" src="/assets/images/logos/logo.svg" alt="FirstOffice" /></Link>
        <nav aria-label="Akun">{links ?? <Link to="/">Kembali ke beranda</Link>}</nav>
      </header>
      <main>{children}</main>
    </div>
  );
}

export function Field({ name, label, error, children }: {
  name: string; label: string; error?: string; children: ReactNode;
}) {
  return (
    <div className="fo-field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error && <small className="fo-error" id={name + "-error"}>{error}</small>}
    </div>
  );
}

export function Notice({ error }: { error?: string }) {
  return error ? <p className="fo-error" role="alert">{error}</p> : null;
}
