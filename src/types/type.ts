import type { z } from "zod";
import type { bookingDetailsSchema } from "./validationBooking";

export interface Office {
    id: number,
    is_popular?: boolean | number | string | null,
    rating?: number | string | null,
    price: number,
    duration: number,
    name: string,
    address?: string | null,
    slug: string,
    city: City,
    thumbnail: string,
    photos: Photo[],
    benefits: Benefit[],
    about: string,
}

interface Photo {
    id: number,
    photo: string,
}

interface Benefit {
    id: number,
    name: string,
}

export interface City {
    id: number;
    name: string;
    slug: string;
    photo: string;
    officeSpaces_count: number;
    officeSpaces: Office[];
}

export type BookingDetails = z.infer<typeof bookingDetailsSchema>;
