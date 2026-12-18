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
    const [carCount, bookingCount, sellCount] = await Promise.all([
      prisma.car.count(),
      prisma.testDriveBooking.count(),
      prisma.sellCarRequest.count()
    ]);

    return NextResponse.json({
      status: "ok",
      database: "connected",
      counts: {
        cars: carCount,
        bookings: bookingCount,
        sellRequests: sellCount
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Health check database error:", error);
    return NextResponse.json({
      status: "degraded",
      database: "error",
      mode: "fallback_catalog",
      timestamp: new Date().toISOString()
    });
  }
}
