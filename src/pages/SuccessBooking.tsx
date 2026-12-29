import { storageUrl } from "../api";
import { Link, Navigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

function confirmationMessage(status: unknown) {
  if (status === "accepted") {
    return "Pesanan sedang diproses. Layanan WhatsApp sudah menerima permintaan pengiriman notifikasi.";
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
    <>
    <Navbar></Navbar>
    <section className="flex flex-1 py-10">
      <div className="flex flex-col w-[450px] m-auto rounded-[20px] border border-[#E0DEF7] p-[30px] gap-[30px] bg-white">
        <div className="flex items-center gap-4">
          <img
            src="/assets/images/icons/verify.svg"
            className="w-[50px] h-[50px] flex shrink-0"
            alt="icon"
          />
          <h1 className="font-extrabold text-[28px] leading-[38px]">
            Booking Finished
          </h1>
        </div>
        <hr className="border-[#F6F5FD]" />
        <div className="flex items-center gap-4">
          <div className="flex shrink-0 w-[140px] h-[100px] rounded-[20px] overflow-hidden">
            <img
              src={storageUrl(office.thumbnail ?? office.thumbnail_url)}
              className="w-full h-full object-cover"
              alt="thumbnail"
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-bold text-xl leading-[30px]">
              {office.name}
            </p>
            <div className="flex items-center gap-[6px]">
              <img
                src="/assets/images/icons/location.svg"
                className="w-6 h-6"
                alt="icon"
              />
              <p className="font-semibold">{office.city?.name ?? office.address ?? "—"}</p>
            </div>
          </div>
        </div>
        <hr className="border-[#F6F5FD]" />
        <div className="flex items-center gap-4">
          <img
            src="/assets/images/icons/receipt-text.svg"
            className="w-[34px] h-[34px]"
            alt="icon"
          />
          <div>
            <p className="font-bold">{booking.booking_trx_id}</p>
            <p className="text-sm leading-[21px] mt-[2px]">
              Save your booking ID securely
            </p>
          </div>
        </div>
        <hr className="border-[#F6F5FD]" />
        <p className="font-semibold leading-[28px] text-center">
          {confirmationMessage(whatsappStatus)}
        </p>
        {amountMismatch && (
          <p role="alert" className="font-semibold text-[#FF2D2D]">
            Total yang tersimpan berbeda dari Grand Total. Simpan kode booking dan hubungi admin untuk mencocokkan nominal.
          </p>
        )}
        <Link to="/check-booking">
        <div
          className="flex items-center justify-center w-full rounded-full p-[16px_26px] gap-3 bg-[#0D903A] font-bold text-[#F7F7FD]"
        >
          <span>View Booking Details</span>
        </div>
        </Link>
      </div>
    </section>
    </>
  );
}
