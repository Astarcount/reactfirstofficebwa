import { storageUrl } from "../api";
import type { Office } from "../types/type";
import { OfficeRating, PopularBadge } from "./OfficeRating";

export default function OfficeCard({ office, onHomepage = false }: OfficeCardProps) {
  return (
    <div className="card">
      <div className="flex flex-col rounded-[20px] border border-[#E0DEF7] bg-white overflow-hidden">
        <div className="thumbnail-container relative w-full h-[200px]">
          <PopularBadge value={office.is_popular} overlay />
          <img
            src={storageUrl(office.thumbnail)}
            className="w-full h-full object-cover"
            alt=""
          />
        </div>
        <div className="card-detail-container flex flex-col p-5 pb-[30px] gap-4">
          <h3 className="line-clamp-2 font-bold text-[22px] leading-[36px] h-[72px]">
            {office.name}
          </h3>
          <div className="office-price flex items-center justify-between">
            <p className="font-semibold text-xl leading-[30px]">
              Rp {office.price.toLocaleString('ID')}
            </p>
            <div className="flex items-center justify-end gap-[6px]">
              <p className="font-semibold">{office.duration} {onHomepage ? "hari" : "days"}</p>
              <img
                src="/assets/images/icons/clock.svg"
                className="w-6 h-6"
                alt=""
              />
            </div>
          </div>
          <hr className="border-[#F6F5FD]" />
          <div className="office-location flex items-center justify-between">
            <div className="flex items-center justify-end gap-[6px]">
              <img
                src="/assets/images/icons/location.svg"
                className="w-6 h-6"
                alt=""
              />
              <p className="font-semibold">{office.city.name}</p>
            </div>
            <OfficeRating value={office.rating} />
          </div>
          <hr className="border-[#F6F5FD]" />
          <div className="office-wifi flex items-center justify-between">
            <div className="flex items-center justify-end gap-[6px]">
              <img
                src="/assets/images/icons/wifi.svg"
                className="w-6 h-6"
                alt=""
              />
              <p className="font-semibold">{onHomepage ? "Wi-Fi cepat" : "Fast-Connection"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OfficeCardProps {
  office: Office;
  onHomepage?: boolean;
}
