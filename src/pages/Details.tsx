import { api, storageUrl } from "../api";
import Navbar from "../components/Navbar";
import { OfficeRating, PopularBadge } from "../components/OfficeRating";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/bundle";
import { Link, useParams } from "react-router-dom";
import type { Office } from "../types/type";
import { useEffect, useState } from "react";

const amenities = [
  ["security-user", "Privasi", "Ruang pribadi"],
  ["cup", "Acara global", "Kompetisi startup"],
  ["home-trend-up", "Keberlanjutan", "Jangka panjang"],
  ["coffee", "Camilan", "Saat istirahat"],
  ["3dcube", "Ruang ringkas", "Untuk fokus"],
  ["group", "Akses bebas", "Setiap hari, 24 jam"],
];

// Display-only examples. The existing contact links stay on this page.
const salesContacts = [
  { name: "Masayoshi", photo: "photo-1.png", number: "+62 000 7384 2165" },
  { name: "Fuji Ovina", photo: "photo-2.png", number: "+62 000 5217 9043" },
];

export default function Details() {
  const { slug } = useParams<{ slug: string }>();
  const [office, setOffice] = useState<Office | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get(`/office/${encodeURIComponent(slug ?? "")}`)
      .then((response) => {
        setOffice(response.data.data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, [slug]);

  if (loading || error || !office) {
    return (
      <main className="browse-page office-page page-message">
        <p role={loading ? "status" : "alert"}>
          {loading ? "Memuat kantor…" : error ? `Gagal memuat kantor: ${error}` : "Kantor tidak ditemukan."}
        </p>
      </main>
    );
  }

  const city = office.city?.name?.trim();
  const address = office.address?.trim();
  const includeCity = city && !address?.toLowerCase().includes(city.toLowerCase());
  const location = [address, includeCity && city].filter(Boolean).join(", ");
  const mapQuery = /\bindonesia\b/i.test(location) ? location : `${location}, Indonesia`;

  return (
    <div className="browse-page office-page detail-page" lang="id">
      <Navbar />
      <main className="browse-width">
        <section id="Gallery" aria-label="Foto kantor">
          <Swiper
            direction="horizontal"
            spaceBetween={10}
            slidesPerView="auto"
            slidesOffsetAfter={10}
            slidesOffsetBefore={10}
          >
            <SwiperSlide>
              <img src={storageUrl(office.thumbnail)} alt={office.name} />
            </SwiperSlide>
            {office.photos.map((photo, index) => (
              <SwiperSlide key={photo.id}>
                <img src={storageUrl(photo.photo)} alt={`${office.name}, foto ${index + 2}`} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        <section id="Details" className="office-layout">
          <article className="office-description">
            <PopularBadge value={office.is_popular} />
            <div className="office-title">
              <div>
                <h1>{office.name}</h1>
                <p className="location-line">
                  <img src="/assets/images/icons/location.svg" alt="" />
                  {city || address || "Lokasi belum tersedia"}
                </p>
              </div>
              <OfficeRating value={office.rating} detailed />
            </div>
            <p className="office-about">{office.about}</p>

            <section className="office-section">
              <h2>Fasilitas kantor</h2>
              <ul className="amenities">
                {amenities.map(([icon, label, note]) => (
                  <li key={icon}>
                    <img src={`/assets/images/icons/${icon}.svg`} alt="" />
                    <div><strong>{label}</strong><p>{note}</p></div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="office-section">
              <h2>Lokasi kantor</h2>
              <strong>{office.name}</strong>
              <p className="office-address">
                {address ? location : "Alamat lengkap belum tersedia."}
                {!address && city && ` Peta menunjukkan wilayah ${city}.`}
              </p>
              {location && (
                <div className="office-map">
                  <div id="my-map-display">
                    <iframe
                      title={address ? `Lokasi ${office.name}` : `Wilayah ${city}`}
                      src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                    />
                  </div>
                  <a
                    className="from-embedmap-code"
                    href="https://www.bootstrapskins.com/themes"
                    id="enable-map-data"
                  >
                    premium bootstrap themes
                  </a>
                </div>
              )}
            </section>
          </article>

          <aside className="office-sidebar">
            <div className="office-panel offer-panel">
              <div>
                <p className="rent-price">Rp {office.price.toLocaleString("id")}</p>
                <p>Untuk {office.duration} hari sewa</p>
              </div>
              {office.benefits.length > 0 && (
                <ul className="benefit-list">
                  {office.benefits.map((benefit) => (
                    <li key={benefit.id}>
                      <img src="/assets/images/icons/verify.svg" alt="" />
                      {benefit.name}
                    </li>
                  ))}
                </ul>
              )}
              <div className="offer-actions">
                <Link className="office-action primary-action" to={`/office/${office.slug}/book`}>
                  <img src="/assets/images/icons/slider-horizontal-white.svg" alt="" />
                  Book This Office
                </Link>
                <button className="office-action secondary-action">
                  <img src="/assets/images/icons/save-add.svg" alt="" />
                  Save for Later
                </button>
              </div>
            </div>

            <section className="office-panel sales-panel">
              <h2>Kontak sales</h2>
              {salesContacts.map(({ name, photo, number }) => (
                <div className="sales-contact" key={name}>
                  <img className="sales-photo" src={`/assets/images/photos/${photo}`} alt="" />
                  <div>
                    <strong>{name}</strong>
                    <p>{number}</p>
                  </div>
                  <div className="sales-actions">
                    <a href="#" aria-label={`Telepon ${name}`}>
                      <img src="/assets/images/icons/call-green.svg" alt="" />
                    </a>
                    <a href="#" aria-label={`Chat dengan ${name}`}>
                      <img src="/assets/images/icons/chat-green.svg" alt="" />
                    </a>
                  </div>
                </div>
              ))}
              <p className="sample-note">Nomor contoh untuk pratinjau.</p>
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}
