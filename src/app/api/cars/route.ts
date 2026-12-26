import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getShowroomCars } from "@/lib/cars-data";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "All";
  const condition = searchParams.get("condition") ?? "ALL";
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();
  const sort = searchParams.get("sort") ?? "featured";

  const { cars, source } = await getShowroomCars();

  const filtered = cars.filter((car) => {
    const matchesCondition =
      condition === "ALL" || car.condition.toUpperCase() === condition.toUpperCase();
    const matchesCategory =
      category === "All" || car.category.toLowerCase() === category.toLowerCase();
    const matchesSearch =
      !search ||
      car.name.toLowerCase().includes(search) ||
      car.brand.toLowerCase().includes(search) ||
      car.category.toLowerCase().includes(search) ||
      car.fuel.toLowerCase().includes(search) ||
      car.drivetrain.toLowerCase().includes(search);

    return matchesCondition && matchesCategory && matchesSearch;
  });

  filtered.sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "hp-desc") return b.horsepower - a.horsepower;
    return Number(b.featured) - Number(a.featured);
  });

  return NextResponse.json({
    cars: filtered,
    total: filtered.length,
    source
  });
}

const createCarSchema = z.object({
  slug: z.string().min(2).max(80),
  name: z.string().min(2).max(100),
  brand: z.string().min(2).max(60),
  year: z.number().int().min(2015).max(2030),
  condition: z.enum(["NEW", "USED"]).default("NEW"),
  category: z.enum(["Electric", "SUV", "Sedan", "Sports"]),
  bodyStyle: z.enum(["sports", "suv", "sedan"]),
  price: z.number().int().positive(),
  priceLabel: z.string().min(2).max(60).optional(),
  horsepower: z.number().int().positive(),
  acceleration: z.string().min(2).max(20).default("8.5s"),
  rangeOrMpg: z.string().min(2).max(40),
  drivetrain: z.string().min(2).max(50).default("FWD"),
  transmission: z.string().min(2).max(50),
  fuel: z.string().min(2).max(50),
  seating: z.number().int().min(2).max(9).default(5),
  mileageKm: z.number().int().nonnegative().nullable().optional(),
  city: z.string().max(40).nullable().optional(),
  ownerType: z.string().max(30).nullable().optional(),
  imageUrl: z.string().min(1).default("/cars/audi-q3.jpg"),
  featured: z.boolean().default(false),
  colors: z
    .array(
      z.object({
        name: z.string().min(1),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/)
      })
    )
    .min(1)
    .default([{ name: "Pearl White", hex: "#e2e8f0" }]),
  highlights: z.array(z.string()).default([]),
  description: z.string().min(10).max(600)
});

export async function POST(request: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      { error: "PostgreSQL DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createCarSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid vehicle payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const priceLabel =
      d.priceLabel ||
      (d.price >= 10000000
        ? `₹${(d.price / 10000000).toFixed(2)} Cr`
        : `₹${(d.price / 100000).toFixed(2)} Lakh`);

    const created = await prisma.car.create({
      data: {
        ...d,
        priceLabel
      }
    });

    return NextResponse.json({ car: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create car:", error);
    return NextResponse.json({ error: "Unable to create vehicle record" }, { status: 500 });
  }
}
