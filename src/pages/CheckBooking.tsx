import { api, storageUrl } from "../api";
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import { BookingExtras, BookingField, BookingHeading, OfficeSummary, PrivacyNote } from "../components/BookingUI";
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

  const customerInfo = bookingDetails && [
    ["Nama lengkap", "security-user-black", bookingDetails.name],
    ["Nomor HP", "call-black", bookingDetails.phone_number],
    ["Mulai sewa", "calendar-black", formatDate(bookingDetails.started_at)],
    ["Selesai sewa", "calendar-black", formatDate(bookingDetails.ended_at)],
  ];

  return (
    <div className="browse-page office-page booking-page my-booking lookup-page" lang="id">
      <Navbar />
      <main>
        <BookingHeading
          title={<>Cek <em>booking</em></>}
          subtitle="Gunakan kode booking dan nomor HP yang kamu isi saat memesan kantor."
        />
        <section id="Check-Booking" className="booking-width">
          <form onSubmit={handleSubmit} className="office-panel lookup-form">
            <BookingField
              id="booking_trx_id" type="text" name="booking_trx_id"
              icon="receipt-text-black" label="Kode booking" placeholder="Masukkan kode booking"
              disabled={isLoading} onChange={handleChange} value={formData.booking_trx_id}
            />
            <BookingField
              id="phone" type="tel" name="phone_number"
              icon="call-black" label="Nomor HP" placeholder="Masukkan nomor HP pemesan"
              disabled={isLoading} onChange={handleChange} value={formData.phone_number}
            />
            <button disabled={isLoading} type="submit" className="office-action primary-action">
              {isLoading ? "Loading..." : "Check Booking"}
            </button>
          </form>

          {error && <p className="lookup-error" role="alert">{error}</p>}

          {bookingDetails && (
            <div id="Result" className="lookup-result">
              <div className="office-panel">
                <OfficeSummary
                  image={storageUrl(office?.thumbnail ?? office?.thumbnail_url)}
                  name={office?.name ?? "Kantor tidak tersedia"}
                  location={<OfficeLocation key={bookingDetails.booking_trx_id} office={office} />}
                />
                <section className="booking-section">
                  <h2>Data pemesan</h2>
                  <dl className="customer-details">
                    {customerInfo?.map(([label, icon, value]) => (
                      <div key={label}>
                        <dt><img src={`/assets/images/icons/${icon}.svg`} alt="" />{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <PrivacyNote />
              </div>

              <div className="office-panel">
                <h2>Rincian pesanan</h2>
                <dl className="booking-lines">
                  <div>
                    <dt>Status pembayaran</dt>
                    <dd className={bookingDetails.is_paid ? "paid-state" : "pending-state"}>
                      {bookingDetails.is_paid ? "SUCCESS" : "PENDING"}
                    </dd>
                  </div>
                  <div><dt>Kode booking</dt><dd>{bookingDetails.booking_trx_id}</dd></div>
                  <div><dt>Durasi sewa</dt><dd>{bookingDetails.duration} hari</dd></div>
                  <div className="total-line">
                    <dt>Total pembayaran</dt>
                    <dd>Rp {bookingDetails.total_amount.toLocaleString("id-ID")}</dd>
                  </div>
                </dl>
                <BookingExtras />
                <a href="" className="office-action secondary-action">
                  <img src="/assets/images/icons/call-black.svg" alt="" />
                  Call Customer Service
                </a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
