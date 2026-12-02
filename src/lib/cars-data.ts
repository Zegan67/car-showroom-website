import type { CarBodyStyle, CarColor, CarItem } from "@/types/car";
import { getPrisma } from "./prisma";

export const DEFAULT_CARS: CarItem[] = [
  {
    id: "apex-volt-gt",
    slug: "apex-volt-gt",
    name: "Apex Volt GT",
    brand: "Apex Motors",
    year: 2026,
    category: "Electric",
    bodyStyle: "sports",
    price: 84900,
    horsepower: 670,
    acceleration: "3.1s",
    rangeOrMpg: "340 mi Range",
    drivetrain: "Dual-Motor AWD",
    transmission: "Single-Speed Direct",
    fuel: "100% Electric",
    featured: true,
    inStock: true,
    colors: [
      { name: "Cobalt Blue", hex: "#2563eb" },
      { name: "Obsidian Black", hex: "#1e293b" },
      { name: "Glacier Silver", hex: "#94a3b8" },
      { name: "Crimson Red", hex: "#dc2626" }
    ],
    description:
      "Flagship electric grand tourer featuring adaptive air suspension, carbon-ceramic brakes, and 800V ultra-fast charging."
  },
  {
    id: "apex-terra-x7",
    slug: "apex-terra-x7",
    name: "Apex Terra X7",
    brand: "Apex Motors",
    year: 2026,
    category: "SUV",
    bodyStyle: "suv",
    price: 72500,
    horsepower: 455,
    acceleration: "4.6s",
    rangeOrMpg: "28 MPG Combined",
    drivetrain: "Intelligent AWD",
    transmission: "8-Speed Automatic",
    fuel: "Twin-Turbo Hybrid",
    featured: true,
    inStock: true,
    colors: [
      { name: "Emerald Pine", hex: "#0f766e" },
      { name: "Pearl White", hex: "#cbd5e1" },
      { name: "Graphite Gray", hex: "#475569" }
    ],
    description:
      "Three-row luxury hybrid SUV combining quiet cabin acoustics, panoramic skyroof, and confident all-weather traction."
  },
  {
    id: "apex-strada-rs",
    slug: "apex-strada-rs",
    name: "Apex Strada RS",
    brand: "Apex Motors",
    year: 2026,
    category: "Sports",
    bodyStyle: "sports",
    price: 112000,
    horsepower: 710,
    acceleration: "2.8s",
    rangeOrMpg: "21 MPG Combined",
    drivetrain: "Rear-Biased AWD",
    transmission: "7-Speed Dual-Clutch",
    fuel: "Twin-Turbo V8",
    featured: true,
    inStock: true,
    colors: [
      { name: "Crimson Red", hex: "#dc2626" },
      { name: "Solar Amber", hex: "#d97706" },
      { name: "Carbon Slate", hex: "#334155" }
    ],
    description:
      "Track-calibrated coupe with active rear aerodynamics, forged aluminum wheels, and titanium exhaust acoustics."
  },
  {
    id: "apex-aura-s",
    slug: "apex-aura-s",
    name: "Apex Aura S",
    brand: "Apex Motors",
    year: 2026,
    category: "Sedan",
    bodyStyle: "sedan",
    price: 54900,
    horsepower: 340,
    acceleration: "4.9s",
    rangeOrMpg: "34 MPG Combined",
    drivetrain: "RWD / AWD",
    transmission: "8-Speed Sport Auto",
    fuel: "Mild-Hybrid Inline-6",
    featured: false,
    inStock: true,
    colors: [
      { name: "Midnight Blue", hex: "#1d4ed8" },
      { name: "Titanium", hex: "#64748b" },
      { name: "Warm Sand", hex: "#a8a29e" }
    ],
    description:
      "Executive sport sedan engineered for effortless highway cruising with acoustic laminated glass and head-up display."
  },
  {
    id: "apex-ion-suv",
    slug: "apex-ion-suv",
    name: "Apex Ion E-SUV",
    brand: "Apex Motors",
    year: 2026,
    category: "Electric",
    bodyStyle: "suv",
    price: 68400,
    horsepower: 510,
    acceleration: "3.9s",
    rangeOrMpg: "315 mi Range",
    drivetrain: "Dual-Motor AWD",
    transmission: "Single-Speed Direct",
    fuel: "100% Electric",
    featured: false,
    inStock: true,
    colors: [
      { name: "Arctic Ice", hex: "#60a5fa" },
      { name: "Deep Charcoal", hex: "#374151" },
      { name: "Forest Teal", hex: "#0d9488" }
    ],
    description:
      "Zero-emission family SUV with bi-directional home power backup, spacious flat floor, and hands-free highway assist."
  },
  {
    id: "apex-monarch-l",
    slug: "apex-monarch-l",
    name: "Apex Monarch L",
    brand: "Apex Motors",
    year: 2026,
    category: "Sedan",
    bodyStyle: "sedan",
    price: 89500,
    horsepower: 490,
    acceleration: "4.2s",
    rangeOrMpg: "29 MPG Combined",
    drivetrain: "All-Wheel Drive",
    transmission: "9-Speed Automatic",
    fuel: "Plug-In Hybrid",
    featured: false,
    inStock: true,
    colors: [
      { name: "Royal Indigo", hex: "#4338ca" },
      { name: "Obsidian Black", hex: "#1e293b" },
      { name: "Champagne", hex: "#b45309" }
    ],
    description:
      "Chauffeur-grade flagship sedan offering reclining rear lounge seating, 52-mile electric commute mode, and active ride control."
  }
];

function normalizeBodyStyle(value: string): CarBodyStyle {
  if (value === "sports" || value === "suv" || value === "sedan") {
    return value;
  }
  return "sedan";
}

function normalizeColors(value: unknown): CarColor[] {
  if (Array.isArray(value) && value.length > 0) {
    return value
      .filter(
        (item): item is CarColor =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as CarColor).name === "string" &&
          typeof (item as CarColor).hex === "string"
      );
  }
  return [{ name: "Cobalt Blue", hex: "#2563eb" }];
}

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

    if (rows.length === 0) {
      return { cars: DEFAULT_CARS, source: "seed-fallback" };
    }

    const mapped: CarItem[] = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      year: row.year,
      category: row.category,
      bodyStyle: normalizeBodyStyle(row.bodyStyle),
      price: row.price,
      horsepower: row.horsepower,
      acceleration: row.acceleration,
      rangeOrMpg: row.rangeOrMpg,
      drivetrain: row.drivetrain,
      transmission: row.transmission,
      fuel: row.fuel,
      featured: row.featured,
      inStock: row.inStock,
      colors: normalizeColors(row.colors),
      description: row.description
    }));

    return { cars: mapped, source: "postgresql" };
  } catch (error) {
    console.warn("Falling back to default showroom inventory:", error);
    return { cars: DEFAULT_CARS, source: "seed-fallback" };
  }
}
