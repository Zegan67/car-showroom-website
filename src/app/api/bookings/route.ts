import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getShowroomCars } from "@/lib/cars-data";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const bookingSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(80),
  customerEmail: z.string().trim().email("Please enter a valid email address"),
  customerPhone: z.string().trim().min(7, "Please enter a valid phone number").max(25),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date"),
  carSlugOrId: z.string().min(1, "Please choose a vehicle"),
  selectedColor: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(500).optional()
});

function generateBookingCode(): string {
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `APX-${randomPart}`;
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const parsed = bookingSchema.safeParse(payload);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid booking request";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const data = parsed.data;
    const { cars } = await getShowroomCars();
    const matchedCar = cars.find(
      (c) => c.id === data.carSlugOrId || c.slug === data.carSlugOrId
    );

    if (!matchedCar) {
      return NextResponse.json({ error: "Selected vehicle was not found." }, { status: 404 });
    }

    const bookingCode = generateBookingCode();
    const prisma = getPrisma();

    if (prisma) {
      try {
        const dbCar = await prisma.car.findFirst({
          where: {
            OR: [{ id: matchedCar.id }, { slug: matchedCar.slug }]
          }
        });

        const saved = await prisma.testDriveBooking.create({
          data: {
            bookingCode,
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            customerPhone: data.customerPhone,
            preferredDate: data.preferredDate,
            selectedColor: data.selectedColor || "Signature",
            notes: data.notes || null,
            carId: dbCar?.id ?? null,
            carName: matchedCar.name
          }
        });

        return NextResponse.json(
          {
            booking: {
              bookingCode: saved.bookingCode,
              carName: saved.carName,
              preferredDate: saved.preferredDate,
              customerName: saved.customerName,
              persistedTo: "postgresql"
            }
          },
          { status: 201 }
        );
      } catch (dbError) {
        console.warn("PostgreSQL insert failed, returning fallback confirmation:", dbError);
      }
    }

    return NextResponse.json(
      {
        booking: {
          bookingCode,
          carName: matchedCar.name,
          preferredDate: data.preferredDate,
          customerName: data.customerName,
          persistedTo: "demo-preview"
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking route error:", error);
    return NextResponse.json(
      { error: "Unexpected error submitting your booking." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({
      bookings: [],
      total: 0,
      source: "database_not_configured"
    });
  }

  try {
    const recent = await prisma.testDriveBooking.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        bookingCode: true,
        carName: true,
        preferredDate: true,
        selectedColor: true,
        status: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      bookings: recent,
      total: recent.length,
      source: "postgresql"
    });
  } catch (error) {
    console.error("Failed to fetch bookings:", error);
    return NextResponse.json({ bookings: [], total: 0, source: "error" });
  }
}
