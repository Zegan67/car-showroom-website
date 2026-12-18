import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const sellCarSchema = z.object({
  sellerName: z.string().trim().min(2, "Please enter your name").max(80),
  sellerPhone: z.string().trim().min(8, "Please enter a valid phone number").max(25),
  city: z.string().trim().min(2).max(50),
  brand: z.string().trim().min(2).max(50),
  model: z.string().trim().min(1).max(60),
  year: z.number().int().min(2005).max(2026),
  fuel: z.enum(["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]),
  kmDriven: z.number().int().min(0).max(500000)
});

function estimateUsedCarRange(brand: string, year: number, fuel: string, kmDriven: number) {
  const brandBase: Record<string, number> = {
    "Maruti Suzuki": 750000,
    Hyundai: 950000,
    Tata: 900000,
    Mahindra: 1350000,
    Toyota: 2200000,
    Honda: 1000000,
    Kia: 1150000,
    BMW: 4500000,
    "Mercedes-Benz": 4800000
  };

  const base = brandBase[brand] ?? 1000000;
  const age = Math.max(0, 2026 - year);
  const ageFactor = Math.max(0.28, Math.pow(0.88, age));
  const kmPenalty = Math.max(0.55, 1 - kmDriven / 220000);
  const fuelBonus = fuel === "Diesel" || fuel === "Hybrid" ? 1.06 : fuel === "Electric" ? 0.96 : 1;

  const mid = Math.round((base * ageFactor * kmPenalty * fuelBonus) / 10000) * 10000;
  const estimatedMin = Math.max(150000, Math.round((mid * 0.92) / 5000) * 5000);
  const estimatedMax = Math.max(estimatedMin + 40000, Math.round((mid * 1.08) / 5000) * 5000);

  return { estimatedMin, estimatedMax };
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const parsed = sellCarSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid valuation details" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const { estimatedMin, estimatedMax } = estimateUsedCarRange(
      d.brand,
      d.year,
      d.fuel,
      d.kmDriven
    );
    const requestCode = `SELL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const prisma = getPrisma();
    if (prisma) {
      try {
        const saved = await prisma.sellCarRequest.create({
          data: {
            requestCode,
            sellerName: d.sellerName,
            sellerPhone: d.sellerPhone,
            city: d.city,
            brand: d.brand,
            model: d.model,
            year: d.year,
            fuel: d.fuel,
            kmDriven: d.kmDriven,
            estimatedMin,
            estimatedMax
          }
        });

        return NextResponse.json(
          {
            valuation: {
              requestCode: saved.requestCode,
              estimatedMin: saved.estimatedMin,
              estimatedMax: saved.estimatedMax,
              persistedTo: "postgresql"
            }
          },
          { status: 201 }
        );
      } catch (dbError) {
        console.warn("PostgreSQL sell request insert failed:", dbError);
      }
    }

    return NextResponse.json(
      {
        valuation: {
          requestCode,
          estimatedMin,
          estimatedMax,
          persistedTo: "demo-preview"
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Sell car route error:", error);
    return NextResponse.json({ error: "Unable to calculate valuation." }, { status: 500 });
  }
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ requests: [], total: 0, source: "database_not_configured" });
  }

  try {
    const requests = await prisma.sellCarRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 25
    });
    return NextResponse.json({ requests, total: requests.length, source: "postgresql" });
  } catch (error) {
    console.error("Failed to fetch sell requests:", error);
    return NextResponse.json({ requests: [], total: 0, source: "error" });
  }
}
