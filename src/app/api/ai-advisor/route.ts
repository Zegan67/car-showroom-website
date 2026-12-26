import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getShowroomCars } from "@/lib/cars-data";
import { estimateOnRoadPrice, formatInr, formatInrShort } from "@/lib/format-inr";
import type { CarItem } from "@/types/car";

export const dynamic = "force-dynamic";

const advisorRequestSchema = z.object({
  message: z.string().trim().min(1, "Please ask a question about cars.").max(600),
  city: z.string().trim().max(50).default("Delhi NCR")
});

function pickMatchingCars(query: string, cars: CarItem[]): CarItem[] {
  const q = query.toLowerCase();
  const direct = cars.filter((car) => {
    const tokens = [
      car.name.toLowerCase(),
      car.brand.toLowerCase(),
      ...car.name.toLowerCase().split(/[\s()+-]+/).filter((w) => w.length >= 3)
    ];
    return tokens.some((t) => q.includes(t));
  });

  if (direct.length > 0) return direct.slice(0, 3);

  if (q.includes("ev") || q.includes("electric")) {
    return cars.filter((c) => c.category === "Electric").slice(0, 3);
  }
  if (q.includes("used") || q.includes("second hand") || q.includes("pre-owned")) {
    return cars.filter((c) => c.condition === "USED").slice(0, 3);
  }
  if (q.includes("sedan") || q.includes("luxury")) {
    return cars.filter((c) => c.category === "Sedan" || c.price >= 4500000).slice(0, 3);
  }
  if (q.includes("7 seat") || q.includes("7-seat") || q.includes("family")) {
    return cars.filter((c) => c.seating >= 7).slice(0, 3);
  }
  if (q.includes("under 15") || q.includes("budget") || q.includes("cheap")) {
    return cars.filter((c) => c.price <= 1500000).slice(0, 3);
  }
  if (q.includes("suv")) {
    return cars.filter((c) => c.category === "SUV").slice(0, 3);
  }

  return cars.filter((c) => c.featured).slice(0, 2);
}

function buildSmartReply(query: string, city: string, cars: CarItem[]): {
  reply: string;
  suggestedCars: CarItem[];
} {
  const q = query.toLowerCase();
  const matched = pickMatchingCars(q, cars);

  const summarizeCar = (car: CarItem) => {
    const onRoad = estimateOnRoadPrice(car.price, city, car.fuel, car.condition).onRoad;
    return `• ${car.name} (${car.year}, ${car.fuel}): Ex-Showroom ${car.priceLabel || formatInrShort(car.price)}, est. On-Road in ${city} ~${formatInrShort(onRoad)}. ${car.horsepower} BHP, ${car.rangeOrMpg}, ${car.transmission}, ${car.seating}-seater. Key highlights: ${car.highlights.join(", ")}.`;
  };

  if (q.includes("compare") || q.includes(" vs ")) {
    if (matched.length >= 2) {
      const [a, b] = matched;
      const aOnRoad = estimateOnRoadPrice(a.price, city, a.fuel, a.condition).onRoad;
      const bOnRoad = estimateOnRoadPrice(b.price, city, b.fuel, b.condition).onRoad;
      return {
        reply:
          `Here is a quick comparison in ${city}:\n\n` +
          `1) ${a.name}: ${formatInrShort(aOnRoad)} on-road • ${a.horsepower} BHP • ${a.rangeOrMpg} • ${a.seating}-seater (${a.fuel}).\n` +
          `2) ${b.name}: ${formatInrShort(bOnRoad)} on-road • ${b.horsepower} BHP • ${b.rangeOrMpg} • ${b.seating}-seater (${b.fuel}).\n\n` +
          `Tip: You can also tick "Compare" on up to 3 cards in the showroom for a full side-by-side table!`,
        suggestedCars: [a, b]
      };
    }
  }

  if (q.includes("emi") || q.includes("loan") || q.includes("finance")) {
    const target = matched[0] ?? cars[0];
    const onRoad = estimateOnRoadPrice(target.price, city, target.fuel, target.condition).onRoad;
    const principal = Math.round(onRoad * 0.8);
    const r = 8.5 / 100 / 12;
    const n = 60;
    const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    return {
      reply:
        `For the ${target.name} in ${city} (est. On-Road ${formatInrShort(onRoad)}):\n` +
        `• With 20% down payment (${formatInrShort(onRoad * 0.2)}), a 5-year loan at 8.5% APR comes to roughly ${formatInr(emi)}/month.\n` +
        `Use the Car Loan & EMI Calculator section on the page to customize down payment and tenure.`,
      suggestedCars: [target]
    };
  }

  if (q.includes("mileage") || q.includes("fuel") || q.includes("hybrid") || q.includes("range")) {
    const efficient = [...cars].sort((a, b) => {
      const aScore = a.fuel.includes("Electric") ? 500 : a.fuel.includes("Hybrid") ? 300 : 100;
      const bScore = b.fuel.includes("Electric") ? 500 : b.fuel.includes("Hybrid") ? 300 : 100;
      return bScore - aScore;
    });
    return {
      reply:
        `Top efficiency & range picks in our showroom:\n` +
        efficient.slice(0, 3).map(summarizeCar).join("\n") +
        `\n\nChoose 100% Electric if you have home charging, or Strong Hybrid (Grand Vitara — 27.97 kmpl) for zero charging hassle.`,
      suggestedCars: efficient.slice(0, 3)
    };
  }

  if (q.includes("sell") || q.includes("resale") || q.includes("trade")) {
    return {
      reply:
        `You can get an instant market resale valuation in the "Sell Your Car" section! Enter your brand, model, year, fuel type, and kilometers driven to receive an estimated ₹ price range and book a free doorstep inspection.`,
      suggestedCars: []
    };
  }

  if (q.includes("safe") || q.includes("ncap") || q.includes("airbag") || q.includes("adas")) {
    return {
      reply:
        `Safety & chassis highlights in our lineup:\n` +
        `• Audi Q3 Technology features 6 airbags, quattro all-wheel grip, and electronic stability control.\n` +
        `• Xiaomi SU7 Max includes high-rigidity steel-aluminum body structure, Brembo brakes, and full ADAS suite.\n` +
        `• Mercedes-AMG G 63 & Jeep Wrangler Rubicon feature reinforced ladder-frame chassis and multi-terrain stability systems.`,
      suggestedCars: cars.filter((c) =>
        ["audi-q3-technology", "xiaomi-su7-max", "mercedes-amg-g63"].includes(c.slug)
      )
    };
  }

  if (matched.length > 0) {
    return {
      reply:
        `Here are the matching car details for ${city}:\n\n` +
        matched.map(summarizeCar).join("\n\n") +
        `\n\nAsk me about on-road pricing, comparisons, safety, EMI, or click a car below to view it in 3D!`,
      suggestedCars: matched
    };
  }

  return {
    reply:
      `I'm your Apex AI Car Advisor! Ask me anything about:\n` +
      `• Specific cars (Audi Q3, Xiaomi SU7 Max, Jeep Wrangler, BMW M2, Mercedes AMG G 63, Brabus G900, Ferrari 458)\n` +
      `• City on-road prices & monthly EMI in ${city}\n` +
      `• SUVs, EV range, performance coupes, or side-by-side car comparisons!`,
    suggestedCars: cars.filter((c) => c.featured).slice(0, 2)
  };
}

async function tryGeminiReply(
  query: string,
  city: string,
  cars: CarItem[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const catalogContext = cars
    .map((c) => {
      const onRoad = estimateOnRoadPrice(c.price, city, c.fuel, c.condition).onRoad;
      return `${c.name} (${c.condition}, ${c.year}, ${c.category}, ${c.fuel}): Ex-Showroom ${formatInrShort(c.price)}, Est. On-Road in ${city} ${formatInrShort(onRoad)}, ${c.horsepower} BHP, ${c.rangeOrMpg}, ${c.transmission}, ${c.seating} seats. Highlights: ${c.highlights.join(", ")}.`;
    })
    .join("\n");

  const systemPrompt =
    `You are Apex AI, an expert Indian automotive advisor for a CarDekho-style car showroom. ` +
    `Answer concisely and accurately in plain text/bullet points using Indian Rupee (₹ Lakh / Cr) context for ${city}. ` +
    `When relevant, reference vehicles from our showroom catalog:\n${catalogContext}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\nUser question: ${query}` }]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 450
          }
        })
      }
    );

    if (!response.ok) return null;
    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = advisorRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid question" },
        { status: 400 }
      );
    }

    const { message, city } = parsed.data;
    const { cars } = await getShowroomCars();
    const suggestedCars = pickMatchingCars(message, cars);

    const geminiText = await tryGeminiReply(message, city, cars);
    if (geminiText) {
      return NextResponse.json({
        reply: geminiText,
        suggestedCars,
        mode: "gemini"
      });
    }

    const smart = buildSmartReply(message, city, cars);
    return NextResponse.json({
      reply: smart.reply,
      suggestedCars: smart.suggestedCars,
      mode: "smart-advisor"
    });
  } catch (error) {
    console.error("AI Advisor error:", error);
    return NextResponse.json(
      { error: "Unable to answer right now. Please try again." },
      { status: 500 }
    );
  }
}
