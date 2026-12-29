import { isPopular, parseRating } from "../types/officeRating";
import type { Office } from "../types/type";

export function PopularBadge({ value, overlay = false }: {
  value: Office["is_popular"];
  overlay?: boolean;
}) {
  if (!isPopular(value)) return null;

  const position = overlay ? "absolute top-5 left-5" : "";
  return (
    <p className={`${position} w-fit rounded-full p-[6px_16px] bg-[#0D903A] font-bold text-sm leading-[21px] text-[#F7F7FD]`}>
      Popular
    </p>
  );
}

export function OfficeRating({ value, detailed = false }: {
  value: Office["rating"];
  detailed?: boolean;
}) {
  const rating = parseRating(value);
  if (rating === null) {
    return <p className="text-sm text-right">Belum ada rating</p>;
  }

  if (!detailed) {
    return (
      <div className="flex items-center justify-end gap-[6px]">
        <p className="font-semibold">{rating}/5</p>
        <img src="/assets/images/icons/Star 1.svg" className="w-6 h-6" alt="" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[6px]">
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          const fill = Math.min(100, Math.max(0, Math.round((rating - index) * 100)));
          return (
            <span key={index} className="relative w-5 h-5">
              {fill < 100 && (
                <img src="/assets/images/icons/Star 5.svg" className="w-5 h-5" alt="" />
              )}
              {fill > 0 && (
                <img
                  src="/assets/images/icons/Star 1.svg"
                  className="absolute w-5 h-5"
                  style={{ inset: 0, clipPath: `inset(0 ${100 - fill}% 0 0)` }}
                  alt=""
                />
              )}
            </span>
          );
        })}
      </div>
      <p className="font-semibold text-right">{rating}/5</p>
    </div>
  );
}
