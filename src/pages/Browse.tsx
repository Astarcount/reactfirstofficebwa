import BrowseCityWrapper from "../wrappers/BrowseCityWrapper";
import BrowseOfficeWrapper from "../wrappers/BrowseOfficeWrapper";
import Navbar from "../components/Navbar";
// Foto ilustrasi dari koleksi kantor Solo, https://images.unsplash.com/photo-1524758631624-e2822e304c36
import officeLounge from "../assets/browse/office-lounge.jpg";
import "./Browse.css";

const considerations = [
  ["security-user", "Privasi", "Cari ruang tertutup jika timmu sering rapat daring."],
  ["group", "Akses ke kantor", "Cek jarak dari halte atau stasiun terdekat."],
  ["3dcube", "Tata ruang", "Lihat foto untuk menilai jarak antarmeja dan luas ruangan."],
  ["cup", "Rating kantor", "Bandingkan skor kantor di area yang kamu incar."],
  ["coffee", "Fasilitas", "Cek ketersediaan Wi-Fi, pantry, dan ruang istirahat."],
  ["home-trend-up", "Durasi sewa", "Hitung biaya per hari dari harga dan durasi paket."],
];

export default function Browse() {
  return (
    <div className="browse-page" lang="id">
      <Navbar showAccount />
      <main>
        <header className="browse-intro">
          <section id="Hero-Banner" className="browse-width browse-hero">
            <div id="Hero-Text" className="intro-copy">
              <p className="intro-label">Sewa kantor di Indonesia</p>
              <h1>Ruang kerja<br /><em>untuk timmu.</em></h1>
              <p className="intro-summary">
                Bandingkan harga, fasilitas, dan durasi sewa kantor di kota pilihanmu.
              </p>
              <div className="intro-actions">
                <a href="#" className="explore-link">
                  Explore Now
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a href="#" className="story-link">
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M10 8.5v7l5.6-3.5z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" />
                  </svg>
                  Watch Story
                </a>
              </div>
            </div>
            <div id="Hero-Image" className="intro-photo">
              <img
                src={officeLounge}
                width="1000"
                height="650"
                fetchPriority="high"
                alt="Area duduk kantor dengan sofa, kursi, dan jendela besar"
              />
            </div>
          </section>
        </header>

        <BrowseCityWrapper />

        <section id="Benefits" className="browse-guide">
          <div className="browse-width">
            <h2>Sebelum menyewa kantor</h2>
            <ul>
              {considerations.map(([icon, title, note]) => (
                <li key={icon}>
                  <img src={`/assets/images/icons/${icon}.svg`} width="26" height="26" alt="" />
                  <div>
                    <h3>{title}</h3>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <BrowseOfficeWrapper />
      </main>
    </div>
  );
}
