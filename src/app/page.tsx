import { getShowroomCars } from "@/lib/cars-data";
import ShowroomClient from "@/components/ShowroomClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cars, source } = await getShowroomCars();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "Apex Motors India",
    description:
      "New & certified used car showroom in India with city-wise on-road prices, 3D WebGL configurator, EMI calculator, and instant car valuation.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://apex-motors-showroom.vercel.app",
    telephone: "+91-1800-200-4910",
    address: {
      "@type": "PostalAddress",
      addressLocality: "New Delhi",
      addressCountry: "IN"
    },
    makesOffer: cars.map((car) => ({
      "@type": "Offer",
      priceCurrency: "INR",
      price: car.price,
      itemOffered: {
        "@type": "Car",
        name: car.name,
        brand: car.brand,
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
