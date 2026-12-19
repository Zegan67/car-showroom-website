import type { Metadata } from "next";
import AdminDashboardClient, {
  type AdminBookingRow,
  type AdminSellRow,
  type DbStatus
} from "@/components/AdminDashboardClient";
import { getShowroomCars } from "@/lib/cars-data";
import { getPrisma, isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dealer Admin Dashboard",
  robots: { index: false, follow: false }
};

function sanitizeDbError(err: unknown): string {
  const raw = err instanceof Error ? err.message : "Unable to reach PostgreSQL.";
  return raw.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "postgresql://***");
}

export default async function AdminPage() {
  const { cars } = await getShowroomCars();
  const configured = isDatabaseConfigured();
  const prisma = getPrisma();

  let dbStatus: DbStatus = "missing_env";
  let dbErrorDetail: string | null = null;
  let initialBookings: AdminBookingRow[] = [];
  let initialSellRequests: AdminSellRow[] = [];

  if (configured && prisma) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      try {
        const [bookings, sellReqs] = await Promise.all([
          prisma.testDriveBooking.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
          prisma.sellCarRequest.findMany({ orderBy: { createdAt: "desc" }, take: 25 })
        ]);
        dbStatus = "connected";
        initialBookings = bookings.map((b) => ({
          id: b.id,
          bookingCode: b.bookingCode,
          customerName: b.customerName,
          customerPhone: b.customerPhone,
          city: b.city,
          carName: b.carName,
          preferredDate: b.preferredDate,
          status: b.status
        }));
        initialSellRequests = sellReqs.map((s) => ({
          id: s.id,
          requestCode: s.requestCode,
          sellerName: s.sellerName,
          sellerPhone: s.sellerPhone,
          city: s.city,
          brand: s.brand,
          model: s.model,
          year: s.year,
          kmDriven: s.kmDriven,
          estimatedMin: s.estimatedMin,
          estimatedMax: s.estimatedMax
        }));
      } catch (schemaErr) {
        dbStatus = "needs_setup";
        dbErrorDetail = sanitizeDbError(schemaErr);
      }
    } catch (connErr) {
      dbStatus = "connection_error";
      dbErrorDetail = sanitizeDbError(connErr);
    }
  }

  return (
    <AdminDashboardClient
      dbStatus={dbStatus}
      dbErrorDetail={dbErrorDetail}
      initialBookings={initialBookings}
      initialSellRequests={initialSellRequests}
      carCount={cars.length}
    />
  );
}
