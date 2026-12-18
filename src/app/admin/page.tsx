import type { Metadata } from "next";
import AdminDashboardClient, {
  type AdminBookingRow,
  type AdminSellRow
} from "@/components/AdminDashboardClient";
import { getShowroomCars } from "@/lib/cars-data";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dealer Admin Dashboard",
  robots: { index: false, follow: false }
};

export default async function AdminPage() {
  const prisma = getPrisma();
  const { cars } = await getShowroomCars();

  let dbConnected = false;
  let initialBookings: AdminBookingRow[] = [];
  let initialSellRequests: AdminSellRow[] = [];

  if (prisma) {
    try {
      const [bookings, sellReqs] = await Promise.all([
        prisma.testDriveBooking.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
        prisma.sellCarRequest.findMany({ orderBy: { createdAt: "desc" }, take: 25 })
      ]);
      dbConnected = true;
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
    } catch (error) {
      console.warn("Admin page DB read failed:", error);
    }
  }

  return (
    <AdminDashboardClient
      dbConnected={dbConnected}
      initialBookings={initialBookings}
      initialSellRequests={initialSellRequests}
      carCount={cars.length}
    />
  );
}
