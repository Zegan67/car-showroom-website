import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getShowroomCars } from "@/lib/cars-data";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "All";
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();
  const sort = searchParams.get("sort") ?? "featured";

  const { cars, source } = await getShowroomCars();

  const filtered = cars.filter((car) => {
    const matchesCategory = category === "All" || car.category.toLowerCase() === category.toLowerCase();
    const matchesSearch =
      !search ||
      car.name.toLowerCase().includes(search) ||
      car.category.toLowerCase().includes(search) ||
      car.fuel.toLowerCase().includes(search) ||
      car.drivetrain.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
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
  brand: z.string().min(2).max(60).default("Apex Motors"),
  year: z.number().int().min(2020).max(2030),
  category: z.enum(["Electric", "SUV", "Sedan", "Sports"]),
  bodyStyle: z.enum(["sports", "suv", "sedan"]),
  price: z.number().int().positive(),
  horsepower: z.number().int().positive(),
  acceleration: z.string().min(2).max(20),
  rangeOrMpg: z.string().min(2).max(40),
  drivetrain: z.string().min(2).max(50),
  transmission: z.string().min(2).max(50),
  fuel: z.string().min(2).max(50),
  featured: z.boolean().default(false),
  colors: z
    .array(
      z.object({
        name: z.string().min(1),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/)
      })
    )
    .min(1),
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
        { error: "Invalid vehicle payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await prisma.car.create({
      data: parsed.data
    });

    return NextResponse.json({ car: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create car:", error);
    return NextResponse.json({ error: "Unable to create vehicle record" }, { status: 500 });
  }
}
