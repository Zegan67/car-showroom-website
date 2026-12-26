import type { CarBodyStyle, CarColor, CarCondition, CarItem } from "@/types/car";
import { getPrisma } from "./prisma";

export const DEFAULT_CARS: CarItem[] = [
  {
    id: "hyundai-creta-sxo",
    slug: "hyundai-creta-sxo",
    name: "Hyundai Creta SX(O)",
    brand: "Hyundai",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 1099000,
    priceLabel: "₹10.99 - 20.15 Lakh",
    horsepower: 158,
    acceleration: "8.9s",
    rangeOrMpg: "18.4 kmpl",
    drivetrain: "FWD",
    transmission: "7-Speed DCT / 6-MT",
    fuel: "Petrol / Diesel",
    seating: 5,
    imageUrl: "/cars/creta.jpg",
    modelUrl: "/models/suv-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Atlas White", hex: "#e2e8f0" },
      { name: "Abyss Black", hex: "#1e293b" },
      { name: "Robust Emerald", hex: "#0f766e" }
    ],
    highlights: ["Level 2 ADAS", "Dual 10.25\" Screens", "Panoramic Sunroof", "Ventilated Seats"],
    description:
      "India's best-selling midsize SUV featuring Level 2 ADAS, Bose 8-speaker audio, panoramic sunroof, and turbo-petrol performance."
  },
  {
    id: "tata-nexon-ev",
    slug: "tata-nexon-ev",
    name: "Tata Nexon EV Empowered+",
    brand: "Tata Motors",
    year: 2026,
    condition: "NEW",
    category: "Electric",
    bodyStyle: "suv",
    price: 1249000,
    priceLabel: "₹12.49 - 17.19 Lakh",
    horsepower: 143,
    acceleration: "8.9s",
    rangeOrMpg: "465 km Range",
    drivetrain: "FWD Electric",
    transmission: "Single-Speed Auto",
    fuel: "100% Electric",
    seating: 5,
    imageUrl: "/cars/nexon-ev.jpg",
    modelUrl: "/models/suv-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Empowered Oxide", hex: "#0d9488" },
      { name: "Pristine White", hex: "#f1f5f9" },
      { name: "Intensi Teal", hex: "#0284c7" }
    ],
    highlights: ["5-Star Bharat NCAP", "45 kWh Battery", "V2L Vehicle-to-Load", "360° Camera"],
    description:
      "5-Star Bharat NCAP certified electric SUV with Arcade.ev infotainment, fast DC charging (10-80% in 40 min), and V2V/V2L power."
  },
  {
    id: "mahindra-xuv700",
    slug: "mahindra-xuv700",
    name: "Mahindra XUV700 AX7L",
    brand: "Mahindra",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 1399000,
    priceLabel: "₹13.99 - 25.14 Lakh",
    horsepower: 197,
    acceleration: "8.4s",
    rangeOrMpg: "16.5 kmpl",
    drivetrain: "AWD / FWD",
    transmission: "6-Speed Torque Converter",
    fuel: "Petrol / Diesel",
    seating: 7,
    imageUrl: "/cars/xuv700.jpg",
    modelUrl: "/models/offroad-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Midnight Black", hex: "#1d4ed8" },
      { name: "Everest White", hex: "#cbd5e1" },
      { name: "Blaze Red", hex: "#b91c1c" }
    ],
    highlights: ["7-Seater Luxury", "200 PS mStallion", "Skyroof Panoramic", "Sony 3D Audio"],
    description:
      "Flagship 7-seater SUV combining mStallion 200 PS performance, AdrenoX connected cabin, and available All-Wheel Drive."
  },
  {
    id: "maruti-grand-vitara",
    slug: "maruti-grand-vitara",
    name: "Maruti Grand Vitara Alpha+",
    brand: "Maruti Suzuki",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 1099000,
    priceLabel: "₹10.99 - 19.93 Lakh",
    horsepower: 114,
    acceleration: "10.2s",
    rangeOrMpg: "27.97 kmpl",
    drivetrain: "AllGrip AWD / FWD",
    transmission: "e-CVT Strong Hybrid",
    fuel: "Strong Hybrid",
    seating: 5,
    imageUrl: "/cars/grand-vitara.jpg",
    modelUrl: "/models/suv-mainstream.glb",
    featured: false,
    inStock: true,
    colors: [
      { name: "Splendid Silver", hex: "#94a3b8" },
      { name: "Nexa Blue", hex: "#1e40af" },
      { name: "Opulent Red", hex: "#dc2626" }
    ],
    highlights: ["27.97 kmpl Hybrid", "Head-Up Display", "Suzuki AllGrip AWD", "Wireless CarPlay"],
    description:
      "Ultra-efficient strong hybrid SUV built for Indian cities and highways with EV-only silent cruising and panoramic sunroof."
  },
  {
    id: "toyota-fortuner-legender",
    slug: "toyota-fortuner-legender",
    name: "Toyota Fortuner Legender",
    brand: "Toyota",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 4366000,
    priceLabel: "₹33.43 - 51.44 Lakh",
    horsepower: 201,
    acceleration: "9.8s",
    rangeOrMpg: "14.2 kmpl",
    drivetrain: "4x4 Low-Range",
    transmission: "6-Speed Automatic",
    fuel: "2.8L Diesel",
    seating: 7,
    imageUrl: "/cars/fortuner.jpg",
    modelUrl: "/models/offroad-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Attitude Black", hex: "#111827" },
      { name: "Platinum White", hex: "#e2e8f0" },
      { name: "Sparkling Bronze", hex: "#78350f" }
    ],
    highlights: ["500 Nm Torque", "4x4 Diff Lock", "JBL 11-Speaker", "Kick-Sensor Tailgate"],
    description:
      "India's undisputed full-size 7-seater SUV benchmark with 500 Nm 2.8L diesel engine, ladder-frame toughness, and unmatched resale."
  },
  {
    id: "bmw-3-series-gl",
    slug: "bmw-3-series-gl",
    name: "BMW 3 Series Gran Limousine",
    brand: "BMW",
    year: 2026,
    condition: "NEW",
    category: "Sedan",
    bodyStyle: "sedan",
    price: 6060000,
    priceLabel: "₹60.60 Lakh",
    horsepower: 255,
    acceleration: "6.2s",
    rangeOrMpg: "15.3 kmpl",
    drivetrain: "Rear-Wheel Drive",
    transmission: "8-Speed Steptronic",
    fuel: "TwinPower Turbo Petrol",
    seating: 5,
    imageUrl: "/cars/bmw-3.jpg",
    modelUrl: "/models/sedan-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Tanzanite Blue", hex: "#1d4ed8" },
      { name: "Mineral White", hex: "#f1f5f9" },
      { name: "Carbon Black", hex: "#1f2937" }
    ],
    highlights: ["Long-Wheelbase Rear", "Curved Display OS 8.5", "Harman Kardon", "M Sport Package"],
    description:
      "Extended-wheelbase luxury sport sedan crafted for executive rear legroom and razor-sharp Rear-Wheel Drive dynamics."
  },
  {
    id: "byd-seal-performance",
    slug: "byd-seal-performance",
    name: "BYD Seal Performance AWD",
    brand: "BYD",
    year: 2026,
    condition: "NEW",
    category: "Electric",
    bodyStyle: "sports",
    price: 5300000,
    priceLabel: "₹41.00 - 53.00 Lakh",
    horsepower: 523,
    acceleration: "3.8s",
    rangeOrMpg: "580 km Range",
    drivetrain: "Dual-Motor AWD",
    transmission: "Single-Speed Direct",
    fuel: "100% Electric",
    seating: 5,
    imageUrl: "/cars/byd-seal.jpg",
    modelUrl: "/models/2024_xiaomi_su7_max.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Crimson Red", hex: "#dc2626" },
      { name: "Atlantis Gray", hex: "#475569" },
      { name: "Arctic Blue", hex: "#2563eb" }
    ],
    highlights: ["0-100 in 3.8s", "82.5 kWh Blade Battery", "Rotating 15.6\" Screen", "5-Star Euro NCAP"],
    description:
      "Supercar-quick electric sports sedan featuring cell-to-body Blade Battery safety and 580 km single-charge range."
  },
  {
    id: "mercedes-glc-used-2023",
    slug: "mercedes-glc-used-2023",
    name: "Mercedes-Benz GLC 300 4MATIC",
    brand: "Mercedes-Benz",
    year: 2023,
    condition: "USED",
    category: "SUV",
    bodyStyle: "suv",
    price: 5850000,
    priceLabel: "₹58.50 Lakh (Certified Used)",
    horsepower: 258,
    acceleration: "6.2s",
    rangeOrMpg: "14.7 kmpl",
    drivetrain: "4MATIC AWD",
    transmission: "9G-TRONIC Auto",
    fuel: "Petrol Mild-Hybrid",
    seating: 5,
    mileageKm: 14200,
    city: "Mumbai",
    ownerType: "1st Owner",
    imageUrl: "/cars/glc-used.jpg",
    modelUrl: "/models/2025_mercedes-benz_g-class_amg_g_63.glb",
    featured: false,
    inStock: true,
    colors: [
      { name: "Selenite Grey", hex: "#64748b" },
      { name: "Obsidian Black", hex: "#1e293b" }
    ],
    highlights: ["200-Point Certified", "14,200 km Driven", "1st Owner Mumbai", "1-Year Warranty"],
    description:
      "CarDekho-style Certified Pre-Owned luxury SUV with full authorized service history, zero accident record, and 1-year powertrain warranty."
  }
];

function normalizeBodyStyle(value: string): CarBodyStyle {
  if (value === "sports" || value === "suv" || value === "sedan") {
    return value;
  }
  return "sedan";
}

function normalizeCondition(value: string): CarCondition {
  return value === "USED" ? "USED" : "NEW";
}

function normalizeColors(value: unknown): CarColor[] {
  if (Array.isArray(value) && value.length > 0) {
    const valid = value.filter(
      (item): item is CarColor =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CarColor).name === "string" &&
        typeof (item as CarColor).hex === "string"
    );
    if (valid.length > 0) return valid;
  }
  return [{ name: "Cobalt Blue", hex: "#2563eb" }];
}

function normalizeHighlights(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function resolveModelUrl(slug: string, bodyStyle: CarBodyStyle): string {
  const matched = DEFAULT_CARS.find((c) => c.slug === slug)?.modelUrl;
  if (matched) return matched;
  if (bodyStyle === "sports") return "/models/2024_xiaomi_su7_max.glb";
  if (bodyStyle === "sedan") return "/models/sedan-mainstream.glb";
  return "/models/suv-mainstream.glb";
}

function normalizeImageUrl(slug: string, rawUrl: string): string {
  const bySlug = DEFAULT_CARS.find((c) => c.slug === slug)?.imageUrl;
  if (rawUrl.endsWith(".svg") && bySlug) {
    return bySlug;
  }
  return rawUrl || bySlug || "/cars/creta.jpg";
}

const LEGACY_DEMO_SLUGS = new Set([
  "apex-volt-gt",
  "apex-terra-x7",
  "apex-strada-rs",
  "apex-aura-s",
  "apex-ion-suv",
  "apex-monarch-l"
]);

export async function getShowroomCars(): Promise<{
  cars: CarItem[];
  source: "postgresql" | "seed-fallback";
}> {
  const prisma = getPrisma();
  if (!prisma) {
    return { cars: DEFAULT_CARS, source: "seed-fallback" };
  }

  try {
    const rows = await prisma.car.findMany({
      where: { inStock: true },
      orderBy: [{ featured: "desc" }, { price: "asc" }]
    });

    const realRows = rows.filter((row) => !LEGACY_DEMO_SLUGS.has(row.slug));

    if (realRows.length === 0) {
      return { cars: DEFAULT_CARS, source: "seed-fallback" };
    }

    const mapped: CarItem[] = realRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      year: row.year,
      condition: normalizeCondition(row.condition),
      category: row.category,
      bodyStyle: normalizeBodyStyle(row.bodyStyle),
      price: row.price,
      priceLabel: row.priceLabel,
      horsepower: row.horsepower,
      acceleration: row.acceleration,
      rangeOrMpg: row.rangeOrMpg,
      drivetrain: row.drivetrain,
      transmission: row.transmission,
      fuel: row.fuel,
      seating: row.seating,
      mileageKm: row.mileageKm,
      city: row.city,
      ownerType: row.ownerType,
      imageUrl: normalizeImageUrl(row.slug, row.imageUrl),
      modelUrl: resolveModelUrl(row.slug, normalizeBodyStyle(row.bodyStyle)),
      featured: row.featured,
      inStock: row.inStock,
      colors: normalizeColors(row.colors),
      highlights: normalizeHighlights(row.highlights),
      description: row.description
    }));

    return { cars: mapped, source: "postgresql" };
  } catch (error) {
    console.warn("Falling back to default showroom inventory:", error);
    return { cars: DEFAULT_CARS, source: "seed-fallback" };
  }
}
