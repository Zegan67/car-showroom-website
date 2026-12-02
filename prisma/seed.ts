import { Prisma, PrismaClient } from "@prisma/client";
import { DEFAULT_CARS } from "../src/lib/cars-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Apex Motors PostgreSQL database...");

  for (const car of DEFAULT_CARS) {
    const colorsJson: Prisma.InputJsonValue = car.colors.map((c) => ({
      name: c.name,
      hex: c.hex
    }));

    await prisma.car.upsert({
      where: { slug: car.slug },
      update: {
        name: car.name,
        brand: car.brand,
        year: car.year,
        category: car.category,
        bodyStyle: car.bodyStyle,
        price: car.price,
        horsepower: car.horsepower,
        acceleration: car.acceleration,
        rangeOrMpg: car.rangeOrMpg,
        drivetrain: car.drivetrain,
        transmission: car.transmission,
        fuel: car.fuel,
        featured: car.featured,
        inStock: car.inStock,
        colors: colorsJson,
        description: car.description
      },
      create: {
        slug: car.slug,
        name: car.name,
        brand: car.brand,
        year: car.year,
        category: car.category,
        bodyStyle: car.bodyStyle,
        price: car.price,
        horsepower: car.horsepower,
        acceleration: car.acceleration,
        rangeOrMpg: car.rangeOrMpg,
        drivetrain: car.drivetrain,
        transmission: car.transmission,
        fuel: car.fuel,
        featured: car.featured,
        inStock: car.inStock,
        colors: colorsJson,
        description: car.description
      }
    });
  }

  console.log(`Seeded ${DEFAULT_CARS.length} vehicles successfully.`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
