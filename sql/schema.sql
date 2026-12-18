-- Manual PostgreSQL setup script (equivalent to `npx prisma db push`)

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
  "imageUrl" TEXT NOT NULL DEFAULT '/cars/creta.png',
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "inStock" BOOLEAN NOT NULL DEFAULT TRUE,
  "colors" JSONB NOT NULL,
  "highlights" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "description" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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
