export interface CarColor {
  name: string;
  hex: string;
}

export type CarBodyStyle = "sports" | "suv" | "sedan";

export interface CarItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  year: number;
  category: string;
  bodyStyle: CarBodyStyle;
  price: number;
  horsepower: number;
  acceleration: string;
  rangeOrMpg: string;
  drivetrain: string;
  transmission: string;
  fuel: string;
  featured: boolean;
  inStock: boolean;
  colors: CarColor[];
  description: string;
}
