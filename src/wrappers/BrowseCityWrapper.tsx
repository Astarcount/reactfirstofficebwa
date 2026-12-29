import { api } from "../api";
import { Swiper, SwiperSlide } from "swiper/react";
import { Scrollbar } from "swiper/modules";
import "swiper/css/bundle";
import CityCard from "../components/CityCard";
import type { City } from "../types/type";
import { useEffect, useState } from "react";
import { Link } from "react-router";

export default function BrowseCityWrapper() {
  const [cities, setCities] = useState<City[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/cities")

      .then((response) => {
        setCities(response.data.data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error instanceof Error ? error.message : "Gagal memuat kota.");
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="browse-width browse-status">Memuat kota…</p>;
  if (error) return <p className="browse-width browse-status" role="alert">Gagal memuat kota: {error}</p>;

  return (
    <section id="Cities" className="browse-width browse-cities">
      <div className="cities-heading">
        <h2>Jelajahi kota</h2>
        <a href="#">
          Explore All City
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
      <Swiper
        modules={[Scrollbar]}
        scrollbar={{ draggable: false }}
        spaceBetween={18}
        slidesPerView="auto"
      >
        {cities.map((city) => (
          <SwiperSlide key={city.id}>
            <Link to={`/city/${city.slug}`}>
              <CityCard city={city} />
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
