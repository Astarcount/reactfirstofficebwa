import { api, storageUrl } from "../api";
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import type { City } from "../types/type";
import OfficeCard from "../components/OfficeCard";
import Navbar from "../components/Navbar";

export default function CityDetails() {
  const { slug } = useParams<{ slug: string }>();
  if (!slug || slug === "index.html") return <Navigate to="/" replace />;
  return <CityOffices key={slug} slug={slug} />;
}

function CityOffices({ slug }: { slug: string }) {
  const [city, setCity] = useState<City | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(`/city/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((response) => {
        setCity(response.data.data);
        setLoading(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setError(error.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  if (loading || error || !city) {
    return (
      <main className="browse-page office-page page-message">
        <p role={loading ? "status" : "alert"}>
          {loading ? "Memuat kota…" : error ? `Gagal memuat kota: ${error}` : "Kota tidak ditemukan."}
        </p>
      </main>
    );
  }

  return (
    <div className="browse-page office-page city-page" lang="id">
      <Navbar />
      <main>
        <header className="browse-intro">
          <section id="Hero-Banner" className="browse-width browse-hero">
            <div id="Hero-Text" className="intro-copy">
              <p className="intro-label">Jelajahi kota</p>
              <h1>Kantor di<br /><em>{city.name}</em></h1>
              <p className="intro-summary">
                Bandingkan lokasi dan biaya sewa untuk menemukan kantor yang cocok untuk timmu.
              </p>
            </div>
            <div id="Hero-Image" className="intro-photo">
              <img src={storageUrl(city.photo)} alt={city.name} />
            </div>
          </section>
        </header>
        <section id="Fresh-Space" className="browse-width browse-offices">
          <h2>Pilihan kantor <span className="city-count">({city.officeSpaces.length})</span></h2>
          {city.officeSpaces.length === 0 && <p>Belum ada kantor di kota ini.</p>}
          <div className="office-list">
            {city.officeSpaces.map((office) => (
              <Link key={office.id} to={`/office/${office.slug}`}>
                <OfficeCard office={office} onHomepage />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
