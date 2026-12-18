export const INDIAN_CITIES = [
  "Delhi NCR",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Chennai",
  "Jaipur"
] as const;

export type IndianCity = (typeof INDIAN_CITIES)[number];

const CITY_RTO_RATES: Record<string, number> = {
  "Delhi NCR": 0.1,
  Mumbai: 0.13,
  Bengaluru: 0.17,
  Hyderabad: 0.14,
  Pune: 0.13,
  Ahmedabad: 0.08,
  Chennai: 0.14,
  Jaipur: 0.11
};

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Math.round(amount));
}

export function formatInrShort(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return formatInr(amount);
}

export function estimateOnRoadPrice(
  exShowroom: number,
  city: string,
  fuel: string,
  condition: "NEW" | "USED"
): {
  exShowroom: number;
  rtoAndTax: number;
  insuranceAndOthers: number;
  onRoad: number;
} {
  if (condition === "USED") {
    const transferFee = Math.round(exShowroom * 0.015);
    return {
      exShowroom,
      rtoAndTax: transferFee,
      insuranceAndOthers: 0,
      onRoad: exShowroom + transferFee
    };
  }

  const isEv = fuel.toLowerCase().includes("electric");
  const baseRto = CITY_RTO_RATES[city] ?? 0.11;
  const effectiveRtoRate = isEv ? Math.max(0.02, baseRto * 0.25) : baseRto;
  const rtoAndTax = Math.round(exShowroom * effectiveRtoRate);
  const insuranceRate = 0.042;
  const tcsRate = exShowroom >= 1000000 ? 0.01 : 0;
  const insuranceAndOthers = Math.round(exShowroom * (insuranceRate + tcsRate)) + 15000;

  return {
    exShowroom,
    rtoAndTax,
    insuranceAndOthers,
    onRoad: exShowroom + rtoAndTax + insuranceAndOthers
  };
}
