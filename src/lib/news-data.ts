export type NewsCategory =
  | "Launches"
  | "EV & Tech"
  | "Reviews"
  | "Industry & Policy"
  | "Buying Guides";

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  category: NewsCategory;
  summary: string;
  content: string[];
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  featured: boolean;
  tags: string[];
}

export const NEWS_CATEGORIES: readonly ("All" | NewsCategory)[] = [
  "All",
  "Launches",
  "EV & Tech",
  "Reviews",
  "Industry & Policy",
  "Buying Guides"
] as const;

export const AUTOMOTIVE_NEWS: NewsArticle[] = [
  {
    id: "news-ev-boom-2026",
    slug: "india-ev-suv-wave-2026-range-charging-guide",
    title: "2026 Electric SUV Wave in India: Real-World Range & Fast-Charging Test",
    category: "EV & Tech",
    summary:
      "We tested India's leading electric SUVs and sedans across city traffic and expressways to compare real-world range, DC fast-charging speeds, and state RTO incentives.",
    content: [
      "Electric vehicles in India have crossed an important tipping point in 2026. With battery packs ranging from 45 kWh in compact SUVs like the Tata Nexon EV to 82.5 kWh Blade Battery architectures in performance sedans such as the BYD Seal, highway range anxiety is steadily shrinking.",
      "Across mixed urban and expressway driving, modern EVs consistently deliver 78% to 86% of their claimed MIDC/WLTP range when driven at 90–100 km/h with climate control set to 24°C.",
      "Another major win for buyers is state road tax (RTO) savings. Several states including Delhi, Maharashtra, and Karnataka continue to offer reduced registration fees for zero-emission cars, making the on-road price difference between an EV and a top-spec automatic SUV smaller than ever."
    ],
    author: "Aarav Mehta — EV Editor",
    publishedAt: "2026-12-03",
    readTime: "4 min read",
    imageUrl: "/cars/nexon-ev.jpg",
    featured: true,
    tags: ["EV", "Charging", "Nexon EV", "BYD Seal"]
  },
  {
    id: "news-creta-vs-xuv700",
    slug: "hyundai-creta-vs-mahindra-xuv700-family-comparison",
    title: "Hyundai Creta SX(O) vs Mahindra XUV700 AX7L: Which SUV Fits Your Family?",
    category: "Reviews",
    summary:
      "Both dominate Indian family garages, yet serve different priorities. Here is how cabin space, ADAS Level 2 tuning, ride comfort, and running costs compare.",
    content: [
      "Shoppers with a ₹18–25 Lakh budget frequently narrow their shortlist down to the top-spec Hyundai Creta SX(O) and mid-to-top variants of the Mahindra XUV700.",
      "The Creta shines as a nimble, easy-to-park urban SUV with ventilated front seats, crisp dual 10.25-inch displays, and effortless 7-speed DCT city manners.",
      "Step up to the XUV700 AX7L if you frequently travel with 6 or 7 passengers or want 200 PS highway punch and optional All-Wheel Drive. Its longer wheelbase delivers superior high-speed stability on expressways."
    ],
    author: "Neha Kulkarni — Road Test Lead",
    publishedAt: "2026-12-02",
    readTime: "5 min read",
    imageUrl: "/cars/creta.jpg",
    featured: true,
    tags: ["Comparison", "Creta", "XUV700", "SUV"]
  },
  {
    id: "news-bharat-ncap-safety",
    slug: "bharat-ncap-6-airbags-adas-safety-norms-india",
    title: "Bharat NCAP & Level 2 ADAS: Why Safety Is Now Top Priority for Indian Buyers",
    category: "Industry & Policy",
    summary:
      "Six airbags, electronic stability control, and 5-star crash ratings are transforming entry and midsize segments across India.",
    content: [
      "Safety ratings have moved from fine print to headline decision criteria in Indian car showrooms. With Bharat NCAP testing protocols aligned to global standards, buyers actively check adult and child occupant protection scores before booking.",
      "Meanwhile, Level 2 ADAS suites—offering autonomous emergency braking, lane keep assist, and adaptive cruise control—have trickled down into ₹15–25 Lakh SUVs.",
      "Dealerships report that over 65% of buyers now ask specifically about high-strength steel structure, ISOFIX mounts, and 360-degree blind-spot cameras during test drives."
    ],
    author: "Vikram Rao — Industry Desk",
    publishedAt: "2026-11-30",
    readTime: "3 min read",
    imageUrl: "/cars/xuv700.jpg",
    featured: false,
    tags: ["Bharat NCAP", "ADAS", "Safety"]
  },
  {
    id: "news-strong-hybrid-mileage",
    slug: "strong-hybrid-cars-27kmpl-highway-city-efficiency",
    title: "Strong Hybrid SUVs Explained: How They Achieve 27+ kmpl Without Plugging In",
    category: "EV & Tech",
    summary:
      "Self-charging strong hybrids like the Maruti Grand Vitara bridge the gap between petrol convenience and EV-like city fuel economy.",
    content: [
      "For drivers who log heavy city miles without dedicated home charging, strong hybrid powertrains offer an ideal middle path. By recovering braking energy into a compact lithium-ion battery, the vehicle runs purely on electric drive at low urban speeds.",
      "In bumper-to-bumper metro traffic, strong hybrids can deliver over 25 kmpl—often beating diesel economy while remaining whisper-quiet.",
      "Combined with smooth e-CVT transmissions, hybrids keep maintenance straightforward with no external charging cables required."
    ],
    author: "Riya Sen — Tech & Powertrain",
    publishedAt: "2026-11-28",
    readTime: "4 min read",
    imageUrl: "/cars/grand-vitara.jpg",
    featured: false,
    tags: ["Hybrid", "Mileage", "Grand Vitara"]
  },
  {
    id: "news-luxury-sedan-vs-suv",
    slug: "bmw-3-series-gran-limousine-vs-luxury-suvs",
    title: "Executive Luxury in 2026: Long-Wheelbase Sedans Still Outshine SUVs on Comfort",
    category: "Launches",
    summary:
      "While SUVs dominate sales charts, stretched luxury sedans like the BMW 3 Series Gran Limousine offer unmatched rear lounge legroom and sharp handling.",
    content: [
      "Chauffeur-driven executives and driving enthusiasts alike continue to gravitate toward long-wheelbase luxury sedans around the ₹60 Lakh mark.",
      "Lower center of gravity gives the BMW 3 Series Gran Limousine flatter cornering and composed highway ride quality compared to taller crossovers, while the extended wheelbase frees up generous rear knee room.",
      "Curved dual displays, wireless smartphone integration, and Harman Kardon acoustics round out an unmistakable cabin experience."
    ],
    author: "Kabir Malhotra — Luxury Desk",
    publishedAt: "2026-11-25",
    readTime: "4 min read",
    imageUrl: "/cars/bmw-3.jpg",
    featured: false,
    tags: ["BMW", "Luxury Sedan", "Launches"]
  },
  {
    id: "news-used-luxury-checklist",
    slug: "certified-used-luxury-car-buying-checklist-india",
    title: "Buying a Certified Used Luxury Car in India? Check These 7 Must-Verify Points",
    category: "Buying Guides",
    summary:
      "Save 25–40% off new on-road prices on 2–3 year old Mercedes, BMW, or Toyota SUVs by following this inspection and RC verification checklist.",
    content: [
      "A 2-to-3-year-old certified pre-owned luxury SUV—like a 2023 Mercedes-Benz GLC with under 20,000 km—lets buyers enjoy flagship refinement while avoiding steep first-year depreciation.",
      "Always verify authorized service center records, check insurance claim history for flood or structural repairs, inspect tire manufacturing date codes, and confirm Hypothecation/NOC clearance before RC transfer.",
      "Choosing a 200-point certified showroom unit with a minimum 1-year powertrain warranty protects you against unexpected electronic or suspension bills."
    ],
    author: "Siddharth Joshi — Pre-Owned Expert",
    publishedAt: "2026-11-21",
    readTime: "5 min read",
    imageUrl: "/cars/glc-used.jpg",
    featured: false,
    tags: ["Used Cars", "Buying Guide", "Mercedes GLC"]
  },
  {
    id: "news-fortuner-touring",
    slug: "toyota-fortuner-legender-long-distance-reliability",
    title: "Why the Toyota Fortuner Legender Remains India's King of Long-Distance Touring",
    category: "Reviews",
    summary:
      "From mountain passes to highway marathons, 500 Nm of diesel torque and ladder-frame durability keep the Fortuner in a league of its own.",
    content: [
      "Few vehicles hold value in India quite like the Toyota Fortuner. Its 2.8-liter turbo-diesel engine produces 500 Nm of effortless torque, making steep inclines and full 7-passenger luggage loads feel unstrained.",
      "With selectable 4x4 low-range gearing and high ground clearance, bad rural roads and monsoon waterlogging rarely slow it down.",
      "Strong after-sales support across tier-1, tier-2, and tier-3 cities completes its appeal as a 10-year ownership companion."
    ],
    author: "Neha Kulkarni — Road Test Lead",
    publishedAt: "2026-11-18",
    readTime: "4 min read",
    imageUrl: "/cars/fortuner.jpg",
    featured: false,
    tags: ["Fortuner", "4x4", "Diesel", "Touring"]
  },
  {
    id: "news-byd-seal-performance",
    slug: "byd-seal-performance-awd-electric-sport-sedan-review",
    title: "BYD Seal Performance AWD: 0–100 km/h in 3.8s & 580 km Range Tested",
    category: "Launches",
    summary:
      "Dual-motor electric torque meets sleek fastback aerodynamics in one of India's quickest electric sedans under ₹55 Lakh.",
    content: [
      "Delivering 523 BHP through dual motors, the BYD Seal Performance AWD brings genuine supercar acceleration to a practical four-door electric sedan.",
      "Its structural Cell-to-Body Blade Battery lowers the floor height while improving torsional rigidity and thermal safety.",
      "With up to 580 km claimed range and a rotating 15.6-inch central touchscreen, it stands out as a compelling alternative to traditional European luxury sedans."
    ],
    author: "Aarav Mehta — EV Editor",
    publishedAt: "2026-11-14",
    readTime: "4 min read",
    imageUrl: "/cars/byd-seal.jpg",
    featured: false,
    tags: ["BYD Seal", "EV", "Performance"]
  }
];
