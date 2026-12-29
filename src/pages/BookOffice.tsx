import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { z } from "zod";
import { api, storageUrl } from "../api";
import { bookingSchema, bookingToday, createBookingQuote } from "../types/validationBooking";
import { BookingExtras, BookingField, BookingHeading, OfficeSummary, PrivacyNote } from "../components/BookingUI";

const banks = [
  { bank: "BCA", logo: "bca.svg", account: "8008129839" },
  { bank: "Mandiri", logo: "mandiri.svg", account: "12379834983281" },
];

const validationErrors = z.record(z.string(), z.array(z.string()));

export default function BookOffice() {
  const { slug } = useParams();
  if (!slug) return <p role="alert">Kantor tidak ditemukan.</p>;
  return <BookingForm key={slug} slug={slug} />;
}

function BookingForm({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const [quote, setQuote] = useState<ReturnType<typeof createBookingQuote> | null>(null);
  const [loadError, setLoadError] = useState("");
  const [formData, setFormData] = useState({ name: "", phone_number: "", started_at: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get(`/office/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      timeout: 10000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setQuote(createBookingQuote(data?.data));
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setLoadError(error instanceof Error && !axios.isAxiosError(error)
        ? error.message
        : "Data kantor tidak dapat dimuat. Silakan coba lagi.");
    });
    return () => controller.abort();
  }, [slug]);

  if (loadError) {
    return (
      <section className="browse-page office-page page-message">
        <p role="alert">{loadError}</p>
        <Link to="/" className="font-bold text-[#0D903A]">Browse Offices</Link>
      </section>
    );
  }
  if (!quote) return <p className="browse-page office-page page-message" role="status">Memuat pesanan…</p>;

  const { office, uniqueCode, totalAmount } = quote;
  const orderError = errors.total_amount?.[0] || errors.office_space_id?.[0] || submitError;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: [] });
    setSubmitError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    setSubmitError("");
    const validation = bookingSchema.safeParse({
      ...formData,
      office_space_id: office.id,
      total_amount: totalAmount,
    });
    if (!validation.success) {
      setErrors(z.flattenError(validation.error).fieldErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const { data } = await api.post("/booking-transaction", validation.data);
      const booking = data?.data;
      if (!booking?.booking_trx_id) {
        setSubmitError("Kode booking belum diterima. Hubungi admin sebelum mengirim ulang.");
        return;
      }

      navigate("/success-booking", {
        state: {
          office,
          booking: { booking_trx_id: booking.booking_trx_id },
          whatsappStatus: data.whatsapp_status,
          amountMismatch: booking.total_amount != null && Number(booking.total_amount) !== totalAmount,
        },
      });
    } catch (error: unknown) {
      const response = axios.isAxiosError(error) ? error.response : undefined;
      if (response?.status === 422) {
        const fields = validationErrors.safeParse(response.data?.errors);
        if (fields.success) setErrors(fields.data);
        if (!fields.success || !Object.keys(validation.data).some((key) => fields.data[key]?.[0])) {
          setSubmitError("Periksa kembali data booking.");
        }
      } else if (response?.status === 401 || response?.status === 403) {
        setSubmitError("Akses ke layanan booking ditolak. Hubungi admin.");
      } else {
        setSubmitError("Status booking belum dapat dipastikan. Hubungi admin sebelum mengirim ulang.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="browse-page office-page booking-page checkout-page" lang="id">
      <BookingHeading
        title={<>Pesan <em>kantor</em></>}
        subtitle="Lengkapi data pemesan dan periksa total pembayaran sebelum transfer."
      />
      <form noValidate onSubmit={handleSubmit} className="booking-width checkout-layout">
        <div className="office-panel">
          <OfficeSummary
            image={storageUrl(office.thumbnail ?? office.thumbnail_url)}
            name={office.name}
            location={office.city?.name ?? office.address ?? "—"}
          />
          <section className="booking-section guest-fields">
            <h2>Data pemesan</h2>
            <BookingField
              id="name" name="name" type="text" label="Nama lengkap"
              icon="security-user-black" placeholder="Masukkan nama lengkap"
              disabled={isLoading} onChange={handleChange} value={formData.name}
              error={errors.name?.[0]}
            />
            <BookingField
              id="phone_number" name="phone_number" type="tel" label="Nomor HP"
              icon="call-black" placeholder="Masukkan nomor HP aktif"
              disabled={isLoading} onChange={handleChange} value={formData.phone_number}
              error={errors.phone_number?.[0]}
            />
            <BookingField
              id="date" name="started_at" type="date" label="Tanggal mulai sewa"
              icon="calendar-black" min={bookingToday()}
              disabled={isLoading} onChange={handleChange} value={formData.started_at}
              error={errors.started_at?.[0]}
            />
          </section>
          <PrivacyNote />
          <BookingExtras />
        </div>

        <div className="office-panel">
          <h2>Rincian pesanan</h2>
          <dl className="booking-lines">
            <div><dt>Durasi sewa</dt><dd>{office.duration} hari</dd></div>
            <div><dt>Subtotal</dt><dd>Rp {office.price.toLocaleString("id-ID")}</dd></div>
            <div><dt>Kode unik</dt><dd className="unique-code">-Rp {uniqueCode}</dd></div>
            <div className="total-line">
              <dt>Total pembayaran</dt>
              <dd>Rp {totalAmount.toLocaleString("id-ID")}</dd>
            </div>
          </dl>
          <p className="payment-hint">
            Transfer sesuai total di atas. Kode unik sudah dikurangkan dari harga sewa.
          </p>
          <section className="booking-section">
            <h2>Rekening tujuan</h2>
            <ul className="bank-list">
              {banks.map(({ bank, logo, account }) => (
                <li key={bank}>
                  <img src={`/assets/images/logos/${logo}`} alt={bank} />
                  <div>
                    <p>FirstOffice Angga <img src="/assets/images/icons/verify.svg" alt="" /></p>
                    <strong>{account}</strong>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          {orderError && <p role="alert">{orderError}</p>}
          <button type="submit" disabled={isLoading} className="office-action primary-action">
            {isLoading ? "Loading..." : "I've already Paid"}
          </button>
        </div>
      </form>
    </main>
  );
}
