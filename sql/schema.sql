-- Optional manual PostgreSQL setup script (if not using `npx prisma db push`)

CREATE TABLE IF NOT EXISTS "Car" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "brand" TEXT NOT NULL DEFAULT 'Apex Motors',
  "year" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "bodyStyle" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "horsepower" INTEGER NOT NULL,
  "acceleration" TEXT NOT NULL,
  "rangeOrMpg" TEXT NOT NULL,
  "drivetrain" TEXT NOT NULL,
  "transmission" TEXT NOT NULL,
  "fuel" TEXT NOT NULL,
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "inStock" BOOLEAN NOT NULL DEFAULT TRUE,
  "colors" JSONB NOT NULL,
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
  "preferredDate" TEXT NOT NULL,
  "selectedColor" TEXT NOT NULL DEFAULT 'Signature',
  "notes" TEXT,
  "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
  "carId" TEXT REFERENCES "Car"("id") ON DELETE SET NULL,
  "carName" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
