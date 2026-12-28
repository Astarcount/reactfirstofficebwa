import { useEffect, useState } from "react";
import axios from "axios";
import type { Office } from "../types/type";
import OfficeCard from "../components/OfficeCard";
import { Link } from "react-router-dom";

export default function BrowseOfficeWrapper() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get("http://192.168.1.14:8000/api/offices", {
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

  if (loading) return <p>Memuat kantor...</p>;

  if (error) return <p role="alert">Gagal memuat kantor: {error}</p>;

  if (offices.length === 0) return <p>Belum ada data kantor.</p>;

  return (
    <section
      id="Fresh-Space"
      className="flex flex-col gap-[30px] w-full max-w-[1130px] mx-auto mt-[100px] mb-[120px]"
    >
      <h2 className="font-bold text-[32px] leading-[48px] text-nowrap text-center">
        Browse Our Fresh Space.
        <br />
        For Your Better Productivity.
      </h2>

      <div className="grid grid-cols-3 gap-[30px]">
        {offices.map((office) => (
          <Link key={office.id} to={`/office/${office.slug}`}>
            <OfficeCard office={office}></OfficeCard>
          </Link>
        ))}
      </div>
    </section>
  );
}