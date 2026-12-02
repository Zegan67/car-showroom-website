import { NextResponse } from "next/server";
import { getPrisma, isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = isDatabaseConfigured();
  const prisma = getPrisma();

  if (!configured || !prisma) {
    return NextResponse.json({
      status: "ok",
      database: "not_configured",
      mode: "fallback_catalog",
      timestamp: new Date().toISOString()
    });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    const carCount = await prisma.car.count();
    const bookingCount = await prisma.testDriveBooking.count();

    return NextResponse.json({
      status: "ok",
      database: "connected",
      counts: {
        cars: carCount,
        bookings: bookingCount
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Health check database error:", error);
    return NextResponse.json(
      {
        status: "degraded",
        database: "error",
        mode: "fallback_catalog",
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    );
  }
}
