export interface CarColor {
  name: string;
  hex: string;
}

export type CarBodyStyle = "sports" | "suv" | "sedan";
export type CarCondition = "NEW" | "USED";

export interface CarItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  year: number;
  condition: CarCondition;
  category: string;
  bodyStyle: CarBodyStyle;
  price: number; // Ex-showroom price in INR (or listed price for used)
  priceLabel: string;
  horsepower: number;
  acceleration: string;
  rangeOrMpg: string;
  drivetrain: string;
  transmission: string;
  fuel: string;
  seating: number;
  mileageKm?: number | null;
  city?: string | null;
  ownerType?: string | null;
  imageUrl: string;
  modelUrl: string;
  featured: boolean;
  inStock: boolean;
  colors: CarColor[];
  highlights: string[];
  description: string;
}
