import { storageUrl } from "../api";
import { Link, Navigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { OfficeSummary } from "../components/BookingUI";

function confirmationMessage(status: unknown) {
  if (status === "accepted") {
    return "Simpan kode booking ini untuk mengecek status pesanan. Notifikasi WhatsApp sedang diproses.";
  }
  if (status === "failed") {
    return "Booking tersimpan, tetapi notifikasi WhatsApp gagal dikirim. Simpan kode di atas untuk cek status.";
  }
  return "Booking tersimpan. Simpan kode di atas dan gunakan nomor HP pemesan untuk cek status.";
}

export default function SuccessBooking() {
  const { state } = useLocation();
  const { office, booking, whatsappStatus, amountMismatch } = state ?? {};

  if (!office || !booking?.booking_trx_id) {
    return <Navigate to="/check-booking" replace />;
  }

  return (
    <div className="browse-page office-page booking-page my-booking success-page" lang="id">
      <Navbar />
      <main className="office-panel confirmation">
        <header>
          <img src="/assets/images/icons/verify.svg" width="50" height="50" alt="" />
          <h1>Booking <em>tersimpan</em></h1>
        </header>
        <OfficeSummary
          image={storageUrl(office.thumbnail ?? office.thumbnail_url)}
          name={office.name}
          location={office.city?.name ?? office.address ?? "—"}
        />
        <div className="booking-code">
          <img src="/assets/images/icons/receipt-text.svg" alt="" />
          <div>
            <p>Kode booking</p>
            <strong>{booking.booking_trx_id}</strong>
          </div>
        </div>
        <p>{confirmationMessage(whatsappStatus)}</p>
        {amountMismatch && (
          <p role="alert">
            Total yang tersimpan berbeda dari total pembayaran. Simpan kode booking dan hubungi admin untuk mencocokkan nominal.
          </p>
        )}
        <Link to="/check-booking" className="office-action primary-action">
          View Booking Details
        </Link>
      </main>
    </div>
  );
}
