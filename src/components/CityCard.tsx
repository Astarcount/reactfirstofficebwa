import { storageUrl } from "../api";
import type { City } from "../types/type";

export default function CityCard({ city }: { city: City }) {
  return (
    <div className="card city-card">
      <img src={storageUrl(city.photo)} alt="" />
      <div className="city-caption">
        <h3>{city.name}</h3>
        <p>{city.officeSpaces_count} kantor</p>
      </div>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 19 19 5M6 5h13v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
