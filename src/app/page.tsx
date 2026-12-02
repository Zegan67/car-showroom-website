import { getShowroomCars } from "@/lib/cars-data";
import ShowroomClient from "@/components/ShowroomClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cars, source } = await getShowroomCars();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "Apex Motors 3D Showroom",
    description:
      "Luxury, electric, and performance vehicle showroom with interactive 3D studio and online test drive booking.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://apex-motors-showroom.vercel.app",
    telephone: "+1-555-234-8910",
    address: {
      "@type": "PostalAddress",
      streetAddress: "480 Horizon Boulevard, Suite 100",
      addressCountry: "US"
    },
    makesOffer: cars.map((car) => ({
      "@type": "Offer",
      priceCurrency: "USD",
      price: car.price,
      itemOffered: {
        "@type": "Car",
        name: car.name,
        modelDate: String(car.year),
        fuelType: car.fuel,
        driveWheelConfiguration: car.drivetrain
      }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ShowroomClient initialCars={cars} dataSource={source} />
    </>
  );
}
