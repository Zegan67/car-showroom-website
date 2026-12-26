import type { CarBodyStyle, CarColor, CarCondition, CarItem } from "@/types/car";
import { getPrisma } from "./prisma";

export const DEFAULT_CARS: CarItem[] = [
  {
    id: "audi-q3-technology",
    slug: "audi-q3-technology",
    name: "Audi Q3 Technology",
    brand: "Audi",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 4489000,
    priceLabel: "₹44.89 - 55.64 Lakh",
    horsepower: 190,
    acceleration: "7.3s",
    rangeOrMpg: "14.93 kmpl",
    drivetrain: "quattro AWD",
    transmission: "7-Speed S tronic",
    fuel: "2.0L TFSI Petrol",
    seating: 5,
    imageUrl: "/cars/audi-q3.jpg",
    modelUrl: "/models/suv-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Glacier White", hex: "#e2e8f0" },
      { name: "Navarra Blue", hex: "#1d4ed8" },
      { name: "Mythos Black", hex: "#1e293b" }
    ],
    highlights: ["quattro All-Wheel Drive", "Audi Virtual Cockpit", "Panoramic Sunroof", "SONOS 3D Sound"],
    description:
      "Refined luxury compact SUV with signature quattro AWD grip, Matrix LED headlamps, panoramic glass roof, and 190 BHP turbo-petrol performance."
  },
  {
    id: "xiaomi-su7-max",
    slug: "xiaomi-su7-max",
    name: "Xiaomi SU7 Max EV",
    brand: "Xiaomi EV",
    year: 2026,
    condition: "NEW",
    category: "Electric",
    bodyStyle: "sports",
    price: 4250000,
    priceLabel: "₹42.50 Lakh (Est. Import)",
    horsepower: 663,
    acceleration: "2.78s",
    rangeOrMpg: "800 km CLTC",
    drivetrain: "Dual-Motor AWD",
    transmission: "Single-Speed Direct",
    fuel: "100% Electric",
    seating: 5,
    imageUrl: "/cars/xiaomi-su7.jpg",
    modelUrl: "/models/2024_xiaomi_su7_max.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Aqua Blue", hex: "#0284c7" },
      { name: "Mineral Gray", hex: "#475569" },
      { name: "Olive Green", hex: "#0f766e" }
    ],
    highlights: ["0-100 in 2.78s", "101 kWh Qilin Battery", "800V HyperCharge", "Active Rear Wing"],
    description:
      "Aerodynamic 800V electric sports fastback delivering supercar 2.78s acceleration, Brembo 4-piston brakes, and 800 km long-distance range."
  },
  {
    id: "jeep-wrangler-rubicon",
    slug: "jeep-wrangler-rubicon",
    name: "Jeep Wrangler Rubicon 392",
    brand: "Jeep",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 7165000,
    priceLabel: "₹67.65 - 71.65 Lakh",
    horsepower: 268,
    acceleration: "6.9s",
    rangeOrMpg: "12.1 kmpl",
    drivetrain: "Rock-Trac 4x4",
    transmission: "8-Speed Automatic",
    fuel: "2.0L Turbo Petrol",
    seating: 5,
    imageUrl: "/cars/jeep-wrangler.jpg",
    modelUrl: "/models/2023_jeep_wrangler_rubicon_392_20th_anniversary.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Firecracker Red", hex: "#dc2626" },
      { name: "Bright White", hex: "#f1f5f9" },
      { name: "Sarge Green", hex: "#14532d" }
    ],
    highlights: ["Trail Rated 4x4", "Front/Rear Tru-Lok", "Removable Roof Panels", "12.3\" Uconnect 5"],
    description:
      "Trail-rated off-road icon engineered with heavy-duty Dana 44 axles, electronic sway-bar disconnect, and open-air removable top."
  },
  {
    id: "bmw-m2-competition",
    slug: "bmw-m2-competition",
    name: "BMW M2 Competition (G87)",
    brand: "BMW",
    year: 2026,
    condition: "NEW",
    category: "Sedan",
    bodyStyle: "sedan",
    price: 10300000,
    priceLabel: "₹1.03 Cr",
    horsepower: 460,
    acceleration: "4.1s",
    rangeOrMpg: "10.1 kmpl",
    drivetrain: "M Rear-Wheel Drive",
    transmission: "8-Speed M Steptronic",
    fuel: "3.0L TwinPower Inline-6",
    seating: 4,
    imageUrl: "/cars/bmw-m2.jpg",
    modelUrl: "/models/sedan-mainstream.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Zandvoort Blue", hex: "#38bdf8" },
      { name: "Toronto Red", hex: "#dc2626" },
      { name: "Black Sapphire", hex: "#1e293b" }
    ],
    highlights: ["460 BHP Twin-Turbo I6", "Carbon Bucket Seats", "Active M Differential", "M Drift Analyser"],
    description:
      "Pure rear-wheel-drive performance coupe featuring flared M arches, M Carbon roof, and 460 BHP straight-six twin-turbo punch."
  },
  {
    id: "mercedes-amg-g63",
    slug: "mercedes-amg-g63",
    name: "Mercedes-Benz AMG G 63",
    brand: "Mercedes-Benz",
    year: 2026,
    condition: "NEW",
    category: "SUV",
    bodyStyle: "suv",
    price: 36000000,
    priceLabel: "₹3.60 Cr",
    horsepower: 577,
    acceleration: "4.4s",
    rangeOrMpg: "8.5 kmpl",
    drivetrain: "AMG Performance 4MATIC",
    transmission: "9G-TRONIC Speedshift",
    fuel: "4.0L V8 Biturbo",
    seating: 5,
    imageUrl: "/cars/mercedes-g63.jpg",
    modelUrl: "/models/2025_mercedes-benz_g-class_amg_g_63.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Obsidian Matte", hex: "#1e293b" },
      { name: "Polar White", hex: "#e2e8f0" },
      { name: "Emerald Green", hex: "#065f46" }
    ],
    highlights: ["Handcrafted 4.0L V8", "3 Differential Locks", "Side-Exit Exhausts", "Burmester 3D Audio"],
    description:
      "Iconic handcrafted V8 Biturbo G-Wagon blending unmistakable boxy presence, triple diff locks, and bespoke Nappa leather luxury."
  },
  {
    id: "brabus-g900-rocket",
    slug: "brabus-g900-rocket",
    name: "Brabus G900 Rocket Edition",
    brand: "Brabus",
    year: 2025,
    condition: "USED",
    category: "SUV",
    bodyStyle: "suv",
    price: 42500000,
    priceLabel: "₹4.25 Cr (Certified Used)",
    horsepower: 888,
    acceleration: "3.7s",
    rangeOrMpg: "7.8 kmpl",
    drivetrain: "4MATIC AWD",
    transmission: "9-Speed AMG Speedshift",
    fuel: "4.5L Twin-Turbo V8",
    seating: 5,
    mileageKm: 4200,
    city: "Mumbai",
    ownerType: "1st Owner",
    imageUrl: "/cars/brabus-g900.jpg",
    modelUrl: "/models/offroad-mainstream.glb",
    featured: false,
    inStock: true,
    colors: [
      { name: "Stealth Charcoal", hex: "#334155" },
      { name: "Signature Black", hex: "#0f172a" }
    ],
    highlights: ["900 PS Rocket V8", "Widestar Carbon Body", "4,200 km Mumbai", "24\" Forged Wheels"],
    description:
      "Certified pre-owned collector's 900 PS Brabus Widestar flagship with exposed carbon aero, custom quilted cabin, and 1-year warranty."
  },
  {
    id: "ferrari-458-italia",
    slug: "ferrari-458-italia",
    name: "Ferrari 458 Italia",
    brand: "Ferrari",
    year: 2022,
    condition: "USED",
    category: "Sedan",
    bodyStyle: "sports",
    price: 38500000,
    priceLabel: "₹3.85 Cr (Certified Used)",
    horsepower: 562,
    acceleration: "3.4s",
    rangeOrMpg: "7.5 kmpl",
    drivetrain: "Rear-Wheel Drive",
    transmission: "7-Speed F1 DCT",
    fuel: "4.5L Naturally Aspirated V8",
    seating: 2,
    mileageKm: 8900,
    city: "Delhi NCR",
    ownerType: "1st Owner",
    imageUrl: "/cars/ferrari-458.jpg",
    modelUrl: "/models/ferrari.glb",
    featured: true,
    inStock: true,
    colors: [
      { name: "Rosso Corsa", hex: "#dc2626" },
      { name: "Giallo Modena", hex: "#eab308" },
      { name: "Nero Daytona", hex: "#1e293b" }
    ],
    highlights: ["9,000 RPM V8", "Pininfarina Styling", "Carbon Ceramic Brakes", "Delhi NCR Certified"],
    description:
      "Collector-grade mid-engine Ferrari V8 coupe with Pininfarina aerodynamics, 9,000 RPM redline, and full authorized service history."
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
  return [{ name: "Glacier White", hex: "#e2e8f0" }];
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
  if (bodyStyle === "sports") return "/models/ferrari.glb";
  if (bodyStyle === "sedan") return "/models/sedan-mainstream.glb";
  return "/models/suv-mainstream.glb";
}

function normalizeImageUrl(slug: string, rawUrl: string): string {
  const bySlug = DEFAULT_CARS.find((c) => c.slug === slug)?.imageUrl;
  return bySlug || rawUrl || "/cars/audi-q3.jpg";
}

const VALID_SLUGS = new Set(DEFAULT_CARS.map((c) => c.slug));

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

    const exactRows = rows.filter((row) => VALID_SLUGS.has(row.slug));

    if (exactRows.length === 0) {
      return { cars: DEFAULT_CARS, source: "seed-fallback" };
    }

    const mapped: CarItem[] = exactRows.map((row) => ({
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
