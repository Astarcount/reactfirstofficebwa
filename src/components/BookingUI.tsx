import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function BookingHeading({ title, subtitle }: { title: ReactNode; subtitle: string }) {
  return (
    <header id="Banner" className="booking-heading">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );
}

export function OfficeSummary({ image, name, location }: {
  image: string;
  name: string;
  location: ReactNode;
}) {
  return (
    <div className="office-summary">
      <img className="office-thumb" src={image} alt="" />
      <div>
        <strong>{name}</strong>
        <div className="location-line">
          <img src="/assets/images/icons/location.svg" alt="" />
          {location}
        </div>
      </div>
    </div>
  );
}

type BookingFieldProps = ComponentPropsWithoutRef<"input"> & {
  id: string;
  name: string;
  label: string;
  icon: string;
  error?: string;
};

export function BookingField({ label, icon, error, ...input }: BookingFieldProps) {
  const errorId = input.name + "-error";
  return (
    <div className="booking-field">
      <label htmlFor={input.id}>{label}</label>
      <div className="field-control">
        <img src={`/assets/images/icons/${icon}.svg`} alt="" />
        <input
          {...input}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      {error && <p id={errorId} role="alert">{error}</p>}
    </div>
  );
}

export function PrivacyNote() {
  return (
    <p className="privacy-note">
      <img src="/assets/images/icons/shield-tick.svg" alt="" />
      Jaga kerahasiaan kode booking dan nomor HP yang kamu pakai untuk memesan.
    </p>
  );
}

export function BookingExtras() {
  return (
    <section className="booking-section">
      <h2>Bonus paket</h2>
      <ul className="amenities">
        <li>
          <img src="/assets/images/icons/coffee.svg" alt="" />
          <div><strong>Camilan</strong><p>Saat istirahat</p></div>
        </li>
        <li>
          <img src="/assets/images/icons/group.svg" alt="" />
          <div><strong>Akses bebas</strong><p>Setiap hari, 24 jam</p></div>
        </li>
      </ul>
    </section>
  );
}
