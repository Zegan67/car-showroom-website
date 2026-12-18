import { Prisma, PrismaClient } from "@prisma/client";
import { DEFAULT_CARS } from "../src/lib/cars-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Indian Car Showroom PostgreSQL database...");

  // Remove old fictional demo vehicles if present from an earlier seed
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
        slug: car.slug,
        ...payload
      }
    });
  }

  console.log(`Seeded ${DEFAULT_CARS.length} showroom vehicles successfully.`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
