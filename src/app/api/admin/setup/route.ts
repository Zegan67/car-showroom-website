import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { DEFAULT_CARS } from "@/lib/cars-data";
import { getPrisma, isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured in Environment Variables." },
      { status: 400 }
    );
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      { error: "Unable to initialize Prisma Client." },
      { status: 500 }
    );
  }

  try {
    // Ensure tables exist
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Car" (
        "id" TEXT PRIMARY KEY,
        "slug" TEXT NOT NULL UNIQUE,
        "name" TEXT NOT NULL,
        "brand" TEXT NOT NULL DEFAULT 'Apex Motors',
        "year" INTEGER NOT NULL,
        "condition" TEXT NOT NULL DEFAULT 'NEW',
        "category" TEXT NOT NULL,
        "bodyStyle" TEXT NOT NULL,
        "price" INTEGER NOT NULL,
        "priceLabel" TEXT NOT NULL DEFAULT '',
        "horsepower" INTEGER NOT NULL,
        "acceleration" TEXT NOT NULL,
        "rangeOrMpg" TEXT NOT NULL,
        "drivetrain" TEXT NOT NULL,
        "transmission" TEXT NOT NULL,
        "fuel" TEXT NOT NULL,
        "seating" INTEGER NOT NULL DEFAULT 5,
        "mileageKm" INTEGER,
        "city" TEXT,
        "ownerType" TEXT,
        "imageUrl" TEXT NOT NULL DEFAULT '/cars/creta.jpg',
        "featured" BOOLEAN NOT NULL DEFAULT FALSE,
        "inStock" BOOLEAN NOT NULL DEFAULT TRUE,
        "colors" JSONB NOT NULL,
        "highlights" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "description" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Upgrade older Car table columns if created before CarDekho upgrade
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "condition" TEXT NOT NULL DEFAULT 'NEW';`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "priceLabel" TEXT NOT NULL DEFAULT '';`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "seating" INTEGER NOT NULL DEFAULT 5;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "mileageKm" INTEGER;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "city" TEXT;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "ownerType" TEXT;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT NOT NULL DEFAULT '/cars/creta.jpg';`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "highlights" JSONB NOT NULL DEFAULT '[]'::jsonb;`);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "TestDriveBooking" (
        "id" TEXT PRIMARY KEY,
        "bookingCode" TEXT NOT NULL UNIQUE,
        "customerName" TEXT NOT NULL,
        "customerEmail" TEXT NOT NULL,
        "customerPhone" TEXT NOT NULL,
        "city" TEXT NOT NULL DEFAULT 'Delhi NCR',
        "preferredDate" TEXT NOT NULL,
        "selectedColor" TEXT NOT NULL DEFAULT 'Signature',
        "notes" TEXT,
        "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
        "carId" TEXT REFERENCES "Car"("id") ON DELETE SET NULL,
        "carName" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await prisma.$executeRawUnsafe(`ALTER TABLE "TestDriveBooking" ADD COLUMN IF NOT EXISTS "city" TEXT NOT NULL DEFAULT 'Delhi NCR';`);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SellCarRequest" (
        "id" TEXT PRIMARY KEY,
        "requestCode" TEXT NOT NULL UNIQUE,
        "sellerName" TEXT NOT NULL,
        "sellerPhone" TEXT NOT NULL,
        "city" TEXT NOT NULL,
        "brand" TEXT NOT NULL,
        "model" TEXT NOT NULL,
        "year" INTEGER NOT NULL,
        "fuel" TEXT NOT NULL,
        "kmDriven" INTEGER NOT NULL,
        "estimatedMin" INTEGER NOT NULL,
        "estimatedMax" INTEGER NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING_INSPECTION',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Remove legacy demo vehicles and upsert the 8 real showroom vehicles
    await prisma.car.deleteMany({
      where: {
        slug: {
          in: [
            "apex-volt-gt",
            "apex-terra-x7",
            "apex-strada-rs",
            "apex-aura-s",
            "apex-ion-suv",
            "apex-monarch-l"
          ]
        }
      }
    });

    for (const car of DEFAULT_CARS) {
      const colorsJson: Prisma.InputJsonValue = car.colors.map((c) => ({
        name: c.name,
        hex: c.hex
      }));
      const highlightsJson: Prisma.InputJsonValue = car.highlights;

      const payload = {
        name: car.name,
        brand: car.brand,
        year: car.year,
        condition: car.condition,
        category: car.category,
        bodyStyle: car.bodyStyle,
        price: car.price,
        priceLabel: car.priceLabel,
        horsepower: car.horsepower,
        acceleration: car.acceleration,
        rangeOrMpg: car.rangeOrMpg,
        drivetrain: car.drivetrain,
        transmission: car.transmission,
        fuel: car.fuel,
        seating: car.seating,
        mileageKm: car.mileageKm ?? null,
        city: car.city ?? null,
        ownerType: car.ownerType ?? null,
        imageUrl: car.imageUrl,
        featured: car.featured,
        inStock: car.inStock,
        colors: colorsJson,
        highlights: highlightsJson,
        description: car.description
      };

      await prisma.car.upsert({
        where: { slug: car.slug },
        update: payload,
        create: {
          id: car.id,
          slug: car.slug,
          ...payload
        }
      });
    }

    return NextResponse.json({
      ok: true,
      seededCars: DEFAULT_CARS.length,
      message: "PostgreSQL tables initialized and 8 showroom cars seeded successfully."
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Database setup failed.";
    console.error("Admin DB setup failed:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
