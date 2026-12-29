import { api, storageUrl } from "../api";
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import type { BookingDetails } from "../types/type";
import { bookingDetailsSchema, viewBookingSchema } from "../types/validationBooking";

function formatDate(date: string) {
  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    dateStyle: "long",
  });
}

// Older check-booking responses include the office but omit officeSpace.city.
function OfficeLocation({ office }: { office: BookingDetails["office"] }) {
  const [city, setCity] = useState(office?.city?.name);
  const slug = office?.slug;

  useEffect(() => {
    if (city || !slug) return;

    const controller = new AbortController();
    api.get(`/office/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      timeout: 5000,
    }).then(({ data }) => {
      const name = data?.data?.city?.name;
      if (typeof name === "string" && name.trim()) setCity(name.trim());
    }).catch(() => {
      // Keep the address visible if the office is no longer listed.
    });

    return () => controller.abort();
  }, [city, slug]);

  return <p className="font-semibold">{city || office?.address || "—"}</p>;
}

export default function CheckBooking() {
  const [formData, setFormData] = useState({ phone_number: "", booking_trx_id: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setBookingDetails(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    setBookingDetails(null);
    setError(null);
    const validation = viewBookingSchema.safeParse(formData);
    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post("/check-booking", validation.data, {
        timeout: 10000,
      });
      const data = response.data?.data;
      if (!data) {
        setError("Booking tidak ditemukan.");
        return;
      }

      const result = bookingDetailsSchema.safeParse({
        ...data,
        office: data.office ?? data.office_space ?? data.officeSpace,
      });
      if (
        !result.success ||
        result.data.booking_trx_id.toUpperCase() !== validation.data.booking_trx_id.toUpperCase()
      ) {
        setError("Data booking dari server tidak sesuai. Silakan coba lagi.");
        return;
      }
      setBookingDetails(result.data);
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status === 404) {
        setError("Kode booking atau nomor HP tidak ditemukan.");
      } else if (status === 422) {
        setError("Periksa kembali kode booking dan nomor HP.");
      } else if (status === 401 || status === 403) {
        setError("Akses ke layanan booking ditolak. Hubungi admin.");
      } else {
        setError("Gagal menghubungi layanan booking. Silakan coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const office = bookingDetails?.office;

  return (
    <>
      <Navbar />
      <div
        id="Banner"
        className="relative w-full h-[240px] flex items-center shrink-0 overflow-hidden -mb-[50px]"
      >
        <h1 className="text-center mx-auto font-extrabold text-[40px] leading-[60px] text-white mb-5 z-20">
          View Your Booking Details
        </h1>
        <div className="absolute w-full h-full bg-[linear-gradient(180deg,_rgba(0,0,0,0)_0%,#000000_91.83%)] z-10" />
        <img
          src="/assets/images/thumbnails/thumbnail-details-5.png"
          className="absolute w-full h-full object-cover object-top"
          alt=""
        />
      </div>
      <section
        id="Check-Booking"
        className="relative flex flex-col w-[930px] shrink-0 gap-[30px] mx-auto mb-[100px] z-20"
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-end rounded-[20px] border border-[#E0DEF7] p-[30px] gap-[16px] bg-white"
        >
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="booking_trx_id" className="font-semibold">
              Booking TRX ID
            </label>
            <div className="flex items-center rounded-full border border-[#000929] px-5 gap-[10px] transition-all duration-300 focus-within:ring-2 focus-within:ring-[#0D903A]">
              <img
                src="/assets/images/icons/receipt-text-black.svg"
                className="w-6 h-6"
                alt="icon"
              />
              <input
                type="text"
                name="booking_trx_id"
                disabled={isLoading}
                onChange={handleChange}
                value={formData.booking_trx_id}
                id="booking_trx_id"
                className="appearance-none outline-none w-full py-3 font-semibold placeholder:font-normal placeholder:text-[#000929]"
                placeholder="Write your booking trx id"
              />
            </div>
          </div>
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="phone" className="font-semibold">
              Phone Number
            </label>
            <div className="flex items-center rounded-full border border-[#000929] px-5 gap-[10px] transition-all duration-300 focus-within:ring-2 focus-within:ring-[#0D903A]">
              <img
                src="/assets/images/icons/call-black.svg"
                className="w-6 h-6"
                alt="icon"
              />
              <input
                type="tel"
                name="phone_number"
                disabled={isLoading}
                onChange={handleChange}
                value={formData.phone_number}
                id="phone"
                className="appearance-none outline-none w-full py-3 font-semibold placeholder:font-normal placeholder:text-[#000929]"
                placeholder="Write your valid number"
              />
            </div>
          </div>
          <button
            disabled={isLoading}
            type="submit"
            className="flex items-center justify-center rounded-full p-[12px_30px] gap-3 bg-[#0D903A] font-bold text-[#F7F7FD]"
          >
            <span className="text-nowrap">{isLoading ? "Loading..." : "Check Booking"}</span>
          </button>
        </form>

        {error && (
          <p role="alert" className="font-semibold text-[#FF2D2D]">{error}</p>
        )}

        {bookingDetails && (
          <div id="Result" className="grid grid-cols-2 gap-[30px]">
            <div className="flex flex-col h-fit shrink-0 rounded-[20px] border border-[#E0DEF7] p-[30px] gap-[30px] bg-white">
              <div className="flex items-center gap-4">
                <div className="flex shrink-0 w-[140px] h-[100px] rounded-[20px] overflow-hidden">
                  <img
                    src={storageUrl(office?.thumbnail ?? office?.thumbnail_url)}
                    className="w-full h-full object-cover"
                    alt="thumbnail"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <p className="font-bold text-xl leading-[30px]">
                    {office?.name ?? "Kantor tidak tersedia"}
                  </p>
                  <div className="flex items-center gap-[6px]">
                    <img
                      src="/assets/images/icons/location.svg"
                      className="w-6 h-6"
                      alt="icon"
                    />
                    <OfficeLocation key={bookingDetails.booking_trx_id} office={office} />
                  </div>
                </div>
              </div>
              <hr className="border-[#F6F5FD]" />
              <div className="flex flex-col gap-4">
                <h2 className="font-bold">Customer Details</h2>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">Full Name</h3>
                  <div className="flex items-center rounded-full px-5 py-3 gap-[10px] bg-[#F7F7FD]">
                    <img
                      src="/assets/images/icons/security-user-black.svg"
                      className="w-6 h-6"
                      alt="icon"
                    />
                    <p className="font-semibold">{bookingDetails.name}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">
                    Phone Number
                  </h3>
                  <div className="flex items-center rounded-full px-5 py-3 gap-[10px] bg-[#F7F7FD]">
                    <img
                      src="/assets/images/icons/call-black.svg"
                      className="w-6 h-6"
                      alt="icon"
                    />
                    <p className="font-semibold">{bookingDetails.phone_number}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">
                    Started At
                  </h3>
                  <div className="flex items-center rounded-full px-5 py-3 gap-[10px] bg-[#F7F7FD]">
                    <img
                      src="/assets/images/icons/calendar-black.svg"
                      className="w-6 h-6"
                      alt="icon"
                    />
                    <p className="font-semibold">{formatDate(bookingDetails.started_at)}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">
                    Ended At
                  </h3>
                  <div className="flex items-center rounded-full px-5 py-3 gap-[10px] bg-[#F7F7FD]">
                    <img
                      src="/assets/images/icons/calendar-black.svg"
                      className="w-6 h-6"
                      alt="icon"
                    />
                    <p className="font-semibold">{formatDate(bookingDetails.ended_at)}</p>
                  </div>
                </div>
              </div>
              <hr className="border-[#F6F5FD]" />
              <div className="flex items-center gap-3">
                <img
                  src="/assets/images/icons/shield-tick.svg"
                  className="w-[30px] h-[30px]"
                  alt="icon"
                />
                <p className="font-semibold leading-[28px]">
                  Privasi Anda aman bersama kami.
                </p>
              </div>
            </div>
            <div className="flex flex-col h-fit shrink-0 rounded-[20px] border border-[#E0DEF7] p-[30px] gap-[30px] bg-white">
              <h2 className="font-bold">Order Details</h2>
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Status Pembayaran</p>
                  <p className={`rounded-full w-fit p-[6px_16px] font-bold text-sm leading-[21px] text-[#F7F7FD] ${bookingDetails.is_paid ? "bg-[#0D903A]" : "bg-[#FF852D]"}`}>
                    {bookingDetails.is_paid ? "SUCCESS" : "PENDING"}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Booking TRX ID</p>
                  <p className="font-bold">{bookingDetails.booking_trx_id}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Duration</p>
                  <p className="font-bold">{bookingDetails.duration} {bookingDetails.duration === 1 ? "Day" : "Days"}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Total Amount</p>
                  <p className="font-bold text-[22px] leading-[33px] text-[#0D903A]">
                    Rp {bookingDetails.total_amount.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
              <hr className="border-[#F6F5FD]" />
              <h2 className="font-bold">Bonus Packages For You</h2>
              <div className="flex justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src="/assets/images/icons/coffee.svg"
                    className="w-[34px] h-[34px]"
                    alt="icon"
                  />
                  <div className="flex flex-col gap-[2px]">
                    <p className="font-bold">Extra Snacks</p>
                    <p className="text-sm leading-[21px]">Work-Life Balance</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <img
                    src="/assets/images/icons/group.svg"
                    className="w-[34px] h-[34px]"
                    alt="icon"
                  />
                  <div className="flex flex-col gap-[2px]">
                    <p className="font-bold">Free Move</p>
                    <p className="text-sm leading-[21px]">Anytime 24/7</p>
                  </div>
                </div>
              </div>
              <hr className="border-[#F6F5FD]" />
              <a
                href=""
                className="flex items-center justify-center w-full rounded-full border border-[#000929] p-[12px_20px] gap-3 bg-white font-semibold"
              >
                <img
                  src="/assets/images/icons/call-black.svg"
                  className="w-6 h-6"
                  alt="icon"
                />
                <span>Call Customer Service</span>
              </a>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
