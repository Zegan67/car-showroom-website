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
    id: "news-xiaomi-su7-ev",
    slug: "xiaomi-su7-max-800v-electric-performance-sedan-review",
    title: "Xiaomi SU7 Max EV: 0–100 km/h in 2.78s & 800V HyperCharging Tested",
    category: "EV & Tech",
    summary:
      "With dual-motor 663 BHP output and an 800 km CLTC battery pack, the Xiaomi SU7 Max showcases the future of long-range performance EVs.",
    content: [
      "The Xiaomi SU7 Max brings supercar acceleration to a sleek four-door electric fastback. Its 101 kWh Qilin battery supports 800V ultra-fast charging, adding over 450 km of range in just 15 minutes.",
      "Aerodynamic active rear wing engineering reduces drag to 0.195 Cd, keeping highway cruising whisper-quiet and efficient.",
      "Inside our 3D Showroom Studio, you can inspect the SU7 Max from every angle and compare its monthly EMI against European luxury sedans."
    ],
    author: "Aarav Mehta — EV Editor",
    publishedAt: "2026-12-20",
    readTime: "4 min read",
    imageUrl: "/cars/xiaomi-su7.jpg",
    featured: true,
    tags: ["EV", "Xiaomi SU7", "800V Charging"]
  },
  {
    id: "news-audi-q3-vs-jeep-wrangler",
    slug: "audi-q3-technology-vs-jeep-wrangler-rubicon-india",
    title: "Audi Q3 quattro vs Jeep Wrangler Rubicon: City Luxury vs True 4x4",
    category: "Reviews",
    summary:
      "Comparing two popular luxury SUVs in India—Audi's refined daily quattro crossover against Jeep's unstoppable Rock-Trac 4x4 icon.",
    content: [
      "Buyers shopping between ₹45 Lakh and ₹72 Lakh often debate whether to pick an everyday European luxury crossover like the Audi Q3 Technology or a dedicated off-roader like the Jeep Wrangler Rubicon.",
      "The Audi Q3 excels in metro traffic and highway smoothness with its 7-speed S tronic dual-clutch gearbox, SONOS 3D audio, and 190 BHP TFSI engine.",
      "The Wrangler Rubicon answers the call of mountain trails and water crossings with Dana 44 solid axles, electronic sway-bar disconnect, and removable roof panels."
    ],
    author: "Neha Kulkarni — Road Test Lead",
    publishedAt: "2026-12-18",
    readTime: "5 min read",
    imageUrl: "/cars/audi-q3.jpg",
    featured: true,
    tags: ["Comparison", "Audi Q3", "Jeep Wrangler", "SUV"]
  },
  {
    id: "news-amg-g63-icon",
    slug: "mercedes-amg-g63-handcrafted-v8-biturbo-india",
    title: "Mercedes-Benz AMG G 63: Why the Handcrafted V8 G-Wagon Rules Luxury Garages",
    category: "Launches",
    summary:
      "Triple differential locks, side-exit V8 exhausts, and bespoke Nappa leather keep the AMG G 63 at the pinnacle of luxury SUVs in India.",
    content: [
      "Few vehicles command instant recognition across Mumbai, Delhi, and Bengaluru like the Mercedes-AMG G 63.",
      "Built around a 4.0-liter handcrafted V8 biturbo engine producing 577 BHP, it sprints from 0 to 100 km/h in 4.4 seconds despite genuine ladder-frame off-road hardware.",
      "Inside, Burmester 3D surround sound and dual widescreen cockpit displays elevate long journeys to first-class comfort."
    ],
    author: "Kabir Malhotra — Luxury Desk",
    publishedAt: "2026-12-15",
    readTime: "4 min read",
    imageUrl: "/cars/mercedes-g63.jpg",
    featured: false,
    tags: ["Mercedes", "AMG G63", "V8"]
  },
  {
    id: "news-bmw-m2-g87",
    slug: "bmw-m2-competition-g87-rear-wheel-drive-india",
    title: "BMW M2 Competition (G87): 460 BHP Pure Rear-Wheel-Drive Driving Thrill",
    category: "Reviews",
    summary:
      "Compact proportions, flared M fenders, and a 3.0L twin-turbo inline-six make the G87 BMW M2 one of the purest driver's cars on sale.",
    content: [
      "At ₹1.03 Crore ex-showroom, the BMW M2 Competition delivers authentic M division engineering in a compact footprint.",
      "Power comes from a 3.0-liter twin-turbocharged inline-six paired with an 8-speed M Steptronic transmission and an Active M Differential.",
      "With carbon bucket seats and M Drift Analyser telemetry, it shines equally on weekend canyon roads and track days."
    ],
    author: "Vikram Rao — Performance Desk",
    publishedAt: "2026-12-12",
    readTime: "4 min read",
    imageUrl: "/cars/bmw-m2.jpg",
    featured: false,
    tags: ["BMW M2", "Performance", "Coupe"]
  },
  {
    id: "news-used-exotic-checklist",
    slug: "certified-pre-owned-ferrari-brabus-buying-guide-india",
    title: "Buying a Certified Used Supercar or Brabus SUV in India: 7-Point Checklist",
    category: "Buying Guides",
    summary:
      "From carbon-ceramic brake wear checks to service history verification, here is how collectors buy pre-owned Ferrari and Brabus models safely.",
    content: [
      "Pre-owned exotic vehicles like the Ferrari 458 Italia and Brabus G900 Rocket Edition offer immediate delivery and avoided first-year depreciation.",
      "Always inspect authorized dealer service logs, verify telemetry ECU health, measure carbon-ceramic rotor wear, and confirm clean insurance & hypothecation records.",
      "Every certified used unit in our showroom undergoes a 200-point diagnostic inspection before entering inventory."
    ],
    author: "Siddharth Joshi — Pre-Owned Expert",
    publishedAt: "2026-12-08",
    readTime: "5 min read",
    imageUrl: "/cars/ferrari-458.jpg",
    featured: false,
    tags: ["Used Cars", "Ferrari 458", "Brabus G900"]
  },
  {
    id: "news-bharat-ncap-ev-policy",
    slug: "state-rto-tax-benefits-luxury-evs-india-2026",
    title: "2026 State RTO Road Tax & Luxury EV Policy: How Buyers Save Lakhs On-Road",
    category: "Industry & Policy",
    summary:
      "Understanding city-by-city RTO road tax rules in Delhi NCR, Mumbai, and Bengaluru helps buyers save significantly on on-road prices.",
    content: [
      "On-road car pricing in India varies noticeably between states due to road tax slabs—ranging from around 8–10% in Ahmedabad and Delhi NCR up to 17% in Karnataka.",
      "Many states continue offering reduced registration fees for electric vehicles, narrowing the on-road price gap between high-performance EVs and petrol rivals.",
      "Use the City Selector at the top of our showroom to preview estimated RTO tax and on-road breakup across 8 major Indian cities."
    ],
    author: "Riya Sen — Policy & Tax",
    publishedAt: "2026-12-05",
    readTime: "3 min read",
    imageUrl: "/cars/jeep-wrangler.jpg",
    featured: false,
    tags: ["RTO Tax", "On-Road Price", "EV Policy"]
  }
];
