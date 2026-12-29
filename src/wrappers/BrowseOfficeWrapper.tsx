import { api } from "../api";
import { useEffect, useState } from "react";
import type { Office } from "../types/type";
import OfficeCard from "../components/OfficeCard";
import { Link } from "react-router-dom";

export default function BrowseOfficeWrapper() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/offices", {
        timeout: 10000,
        signal: controller.signal,
      })
      .then((response) => {
        const data = response.data?.data ?? response.data;

        if (!Array.isArray(data) || data.some((item) => item?.id == null)) {
          throw new Error("Format daftar kantor tidak sesuai.");
        }

        setOffices(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (loading) return <p className="browse-width browse-status">Memuat kantor…</p>;

  if (error) return <p className="browse-width browse-status" role="alert">Gagal memuat kantor: {error}</p>;

  if (offices.length === 0) return <p className="browse-width browse-status">Belum ada data kantor.</p>;

  return (
    <section id="Fresh-Space" className="browse-width browse-offices">
      <h2>Pilihan kantor</h2>
      <div className="office-list">
        {offices.map((office) => (
          <Link key={office.id} to={`/office/${office.slug}`}>
            <OfficeCard office={office} onHomepage />
          </Link>
        ))}
      </div>
    </section>
  );
}
