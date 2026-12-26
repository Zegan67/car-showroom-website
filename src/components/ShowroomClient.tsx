"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeIndianRupee,
  Box,
  Database,
  GitCompareArrows,
  Lightbulb,
  MapPin,
  Menu,
  Newspaper,
  RotateCw,
  Search,
  ShieldCheck,
  Sparkles,
  X
} from "lucide-react";
import type { CarItem } from "@/types/car";
import {
  INDIAN_CITIES,
  estimateOnRoadPrice,
  formatInr,
  formatInrShort
} from "@/lib/format-inr";
import { AUTOMOTIVE_NEWS } from "@/lib/news-data";
import CarAiAssistant from "./CarAiAssistant";
import CarShowroom3D, { type CameraPreset } from "./CarShowroom3D";

interface ShowroomClientProps {
  initialCars: CarItem[];
  dataSource: "postgresql" | "seed-fallback";
}

const CATEGORIES = ["All", "SUV", "Electric", "Sedan"] as const;
const BUDGET_RANGES = [
  { label: "All Budgets", value: "ALL" },
  { label: "Under ₹50 Lakh", value: "UNDER_50L" },
  { label: "₹50 Lakh – ₹1.5 Cr", value: "50L_150L" },
  { label: "Exotic ₹1.5 Cr+", value: "ABOVE_150L" }
] as const;

function getTodayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function ShowroomClient({ initialCars, dataSource }: ShowroomClientProps) {
  const [cars] = useState<CarItem[]>(initialCars);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>("Delhi NCR");

  // Hero "Find Your Right Car" finder state
  const [finderCondition, setFinderCondition] = useState<"NEW" | "USED">("NEW");
  const [finderBudget, setFinderBudget] = useState<string>("ALL");
  const [finderCategory, setFinderCategory] = useState<string>("All");

  // 3D Studio state
  const [studioCarId, setStudioCarId] = useState<string>(initialCars[0]?.id ?? "");
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialCars) {
      map[c.id] = c.colors[0]?.hex ?? "#2563eb";
    }
    return map;
  });
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("quarter");
  const [autoRotate, setAutoRotate] = useState(true);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [studioViewMode, setStudioViewMode] = useState<"3d" | "photo">("3d");

  // Inventory filter state
  const [conditionFilter, setConditionFilter] = useState<"ALL" | "NEW" | "USED">("ALL");
  const [category, setCategory] = useState<string>("All");
  const [budgetFilter, setBudgetFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  // Compare state (max 3 cars)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Detail modal
  const [modalCar, setModalCar] = useState<CarItem | null>(null);

  // EMI calculator state (INR)
  const [financeCarId, setFinanceCarId] = useState<string>(initialCars[0]?.id ?? "");
  const [vehiclePrice, setVehiclePrice] = useState<number>(initialCars[0]?.price ?? 4489000);
  const [downPayment, setDownPayment] = useState<number>(900000);
  const [loanTerm, setLoanTerm] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(8.5);

  // Sell Your Car state
  const [sellName, setSellName] = useState("");
  const [sellPhone, setSellPhone] = useState("");
  const [sellBrand, setSellBrand] = useState("Hyundai");
  const [sellModel, setSellModel] = useState("Creta SX");
  const [sellYear, setSellYear] = useState<number>(2022);
  const [sellFuel, setSellFuel] = useState<"Petrol" | "Diesel" | "CNG" | "Electric" | "Hybrid">("Petrol");
  const [sellKm, setSellKm] = useState<number>(28000);
  const [sellSubmitting, setSellSubmitting] = useState(false);
  const [sellFeedback, setSellFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Test Drive Booking state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState(getTodayIso);
  const [bookingCarId, setBookingCarId] = useState<string>(initialCars[0]?.id ?? "");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const studioCar = useMemo(
    () => cars.find((c) => c.id === studioCarId) ?? cars[0],
    [cars, studioCarId]
  );

  const studioColorHex = studioCar
    ? selectedColors[studioCar.id] ?? studioCar.colors[0]?.hex ?? "#2563eb"
    : "#2563eb";

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cars.filter((car) => {
      const matchesCond = conditionFilter === "ALL" || car.condition === conditionFilter;
      const matchesCat = category === "All" || car.category === category;
      const matchesBudget =
        budgetFilter === "ALL" ||
        (budgetFilter === "UNDER_50L" && car.price <= 5000000) ||
        (budgetFilter === "50L_150L" && car.price > 5000000 && car.price <= 15000000) ||
        (budgetFilter === "ABOVE_150L" && car.price > 15000000);
      const matchesSearch =
        !q ||
        car.name.toLowerCase().includes(q) ||
        car.brand.toLowerCase().includes(q) ||
        car.category.toLowerCase().includes(q) ||
        car.fuel.toLowerCase().includes(q);
      return matchesCond && matchesCat && matchesBudget && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "hp-desc") return b.horsepower - a.horsepower;
      return Number(b.featured) - Number(a.featured);
    });
  }, [cars, conditionFilter, category, budgetFilter, search, sort]);

  const compareCars = useMemo(
    () => cars.filter((c) => compareIds.includes(c.id)),
    [cars, compareIds]
  );

  const emiStats = useMemo(() => {
    const clampedDown = Math.min(downPayment, Math.max(0, vehiclePrice - 50000));
    const principal = Math.max(0, vehiclePrice - clampedDown);
    const monthlyRate = Math.max(0, interestRate) / 100 / 12;

    let monthly = 0;
    if (monthlyRate === 0) {
      monthly = principal / loanTerm;
    } else {
      const factor = Math.pow(1 + monthlyRate, loanTerm);
      monthly = (principal * monthlyRate * factor) / (factor - 1);
    }

    const totalPayable = monthly * loanTerm;
    const totalInterest = Math.max(0, totalPayable - principal);

    return { principal, monthly, totalPayable, totalInterest, clampedDown };
  }, [vehiclePrice, downPayment, loanTerm, interestRate]);

  function applyHeroFinder() {
    setConditionFilter(finderCondition);
    setCategory(finderCategory);
    setBudgetFilter(finderBudget);
    document.getElementById("inventory")?.scrollIntoView({ behavior: "smooth" });
  }

  function toggleCompare(carId: string) {
    setCompareIds((prev) => {
      if (prev.includes(carId)) return prev.filter((id) => id !== carId);
      if (prev.length >= 3) return [...prev.slice(1), carId];
      return [...prev, carId];
    });
  }

  function handleSelectFinanceCar(carId: string) {
    setFinanceCarId(carId);
    const match = cars.find((c) => c.id === carId);
    if (match) {
      const { onRoad } = estimateOnRoadPrice(match.price, selectedCity, match.fuel, match.condition);
      setVehiclePrice(onRoad);
      setDownPayment(Math.round((onRoad * 0.2) / 10000) * 10000);
    }
  }

  function inspectIn3D(car: CarItem) {
    setStudioCarId(car.id);
    setStudioViewMode("3d");
    setCameraPreset("quarter");
    document.getElementById("studio-3d")?.scrollIntoView({ behavior: "smooth" });
  }

  function jumpToTestDrive(car: CarItem) {
    setBookingCarId(car.id);
    setModalCar(null);
    document.getElementById("test-drive")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSellCarSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSellSubmitting(true);
    setSellFeedback(null);

    try {
      const res = await fetch("/api/sell-car", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerName: sellName,
          sellerPhone: sellPhone,
          city: selectedCity,
          brand: sellBrand,
          model: sellModel,
          year: Number(sellYear),
          fuel: sellFuel,
          kmDriven: Number(sellKm)
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setSellFeedback({
          type: "error",
          message: data.error || "Please check your car details."
        });
        return;
      }

      const minText = formatInrShort(data.valuation.estimatedMin);
      const maxText = formatInrShort(data.valuation.estimatedMax);
      const dbMsg =
        data.valuation.persistedTo === "postgresql"
          ? "Saved in PostgreSQL."
          : "Instant demo estimate (connect DATABASE_URL to save).";

      setSellFeedback({
        type: "success",
        message: `Estimated Value for ${sellYear} ${sellBrand} ${sellModel}: ${minText} – ${maxText} (Ref: ${data.valuation.requestCode}). ${dbMsg}`
      });
    } catch {
      setSellFeedback({
        type: "error",
        message: "Unable to connect right now. Please try again."
      });
    } finally {
      setSellSubmitting(false);
    }
  }

  async function handleBookingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingSubmitting(true);
    setBookingResult(null);

    const activeCar = cars.find((c) => c.id === bookingCarId);
    const chosenHex = activeCar ? selectedColors[activeCar.id] : undefined;
    const chosenColorName =
      activeCar?.colors.find((col) => col.hex === chosenHex)?.name ?? "Signature";

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          city: selectedCity,
          preferredDate,
          carSlugOrId: bookingCarId,
          selectedColor: chosenColorName,
          notes: bookingNotes
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setBookingResult({
          type: "error",
          message: data.error || "Please double-check your booking details."
        });
        return;
      }

      const storageNote =
        data.booking.persistedTo === "postgresql"
          ? "Saved in PostgreSQL database."
          : "Preview confirmation (connect DATABASE_URL to persist in PostgreSQL).";

      setBookingResult({
        type: "success",
        message: `Booking ${data.booking.bookingCode} confirmed for ${data.booking.carName} in ${data.booking.city} on ${data.booking.preferredDate}. ${storageNote}`
      });

      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setBookingNotes("");
    } catch {
      setBookingResult({
        type: "error",
        message: "Network error while saving your reservation. Please try again."
      });
    } finally {
      setBookingSubmitting(false);
    }
  }

  return (
    <>
      <header className="site-header" id="top">
        <nav className="navbar container" aria-label="Primary navigation">
          <div className="brand-cluster">
            <a href="#top" className="brand">
              <span className="brand-mark" aria-hidden="true">
                A
              </span>
              <span>
                APEX <strong>INDIA</strong>
              </span>
            </a>

            <div className="city-picker" title="Select city for On-Road Price">
              <MapPin size={14} color="#38bdf8" />
              <label htmlFor="citySelect" className="sr-only">
                City
              </label>
              <select
                id="citySelect"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                {INDIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
            <li>
              <a href="#inventory" onClick={() => setMenuOpen(false)}>
                New &amp; Used Cars
              </a>
            </li>
            <li>
              <a href="#financing" onClick={() => setMenuOpen(false)}>
                EMI Calculator
              </a>
            </li>
            <li>
              <a href="#sell-car" onClick={() => setMenuOpen(false)}>
                Sell Car
              </a>
            </li>
            <li>
              <Link href="/news" onClick={() => setMenuOpen(false)}>
                Car News
              </Link>
            </li>
            <li>
              <Link href="/admin" onClick={() => setMenuOpen(false)}>
                Dealer Admin
              </Link>
            </li>
            <li>
              <a
                href="#test-drive"
                className="btn btn-sm btn-accent-warm"
                onClick={() => setMenuOpen(false)}
              >
                Book Test Drive
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main>
        {/* Hero: CarDekho-style Finder + 3D Studio */}
        <section className="hero" id="studio-3d">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> New Cars &bull; On-Road Prices &bull; 3D Studio
              </span>
              <h1>Find Your Right Car in {selectedCity}</h1>
              <p className="hero-subtitle">
                Compare India’s top SUVs, EVs, and certified pre-owned luxury cars with real
                city-wise on-road pricing, instant EMI estimates, and interactive 360° 3D inspection.
              </p>

              <div className="finder-card">
                <div className="finder-tabs" role="group" aria-label="New or Used car search">
                  <button
                    type="button"
                    className={`finder-tab ${finderCondition === "NEW" ? "active" : ""}`}
                    onClick={() => setFinderCondition("NEW")}
                  >
                    New Cars
                  </button>
                  <button
                    type="button"
                    className={`finder-tab ${finderCondition === "USED" ? "active" : ""}`}
                    onClick={() => setFinderCondition("USED")}
                  >
                    Used Cars
                  </button>
                </div>

                <div className="finder-fields">
                  <div>
                    <label htmlFor="finderBudget" className="sr-only">
                      Select Budget
                    </label>
                    <select
                      id="finderBudget"
                      className="input-control"
                      value={finderBudget}
                      onChange={(e) => setFinderBudget(e.target.value)}
                    >
                      {BUDGET_RANGES.map((b) => (
                        <option key={b.value} value={b.value}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="finderCategory" className="sr-only">
                      Vehicle Type
                    </label>
                    <select
                      id="finderCategory"
                      className="input-control"
                      value={finderCategory}
                      onChange={(e) => setFinderCategory(e.target.value)}
                    >
                      <option value="All">All Body Types</option>
                      <option value="SUV">SUV</option>
                      <option value="Electric">Electric (EV)</option>
                      <option value="Sedan">Luxury Sedan</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-accent-warm btn-full"
                  onClick={applyHeroFinder}
                >
                  <Search size={16} /> Search Cars in {selectedCity}
                </button>
              </div>
            </div>

            {studioCar && (
              <div className="studio-shell">
                <div className="studio-topbar">
                  <div className="studio-title-wrap">
                    <span>
                      {studioCar.brand} &bull; {studioCar.fuel} &bull; {studioCar.horsepower} BHP
                    </span>
                    <h2>{studioCar.name}</h2>
                  </div>
                  <div className="studio-price-tag">
                    <strong>{formatInrShort(studioCar.price)}</strong>
                    <span>
                      On-road {selectedCity}:{" "}
                      {formatInrShort(
                        estimateOnRoadPrice(
                          studioCar.price,
                          selectedCity,
                          studioCar.fuel,
                          studioCar.condition
                        ).onRoad
                      )}
                    </span>
                  </div>
                </div>

                {studioViewMode === "3d" ? (
                  <CarShowroom3D
                    carName={studioCar.name}
                    modelUrl={studioCar.modelUrl}
                    bodyStyle={studioCar.bodyStyle}
                    colorHex={studioColorHex}
                    autoRotate={autoRotate}
                    headlightsOn={headlightsOn}
                    cameraPreset={cameraPreset}
                  />
                ) : (
                  <div className="canvas-frame">
                    <img
                      src={studioCar.imageUrl}
                      alt={`${studioCar.year} ${studioCar.name}`}
                      className="car-photo"
                    />
                    <div className="canvas-hint">Studio Photograph &bull; Switch to 3D Model to rotate 360°</div>
                  </div>
                )}

                <div className="studio-controls">
                  <div className="camera-pills" role="group" aria-label="3D camera angles">
                    <button
                      type="button"
                      className={`pill-btn ${studioViewMode === "3d" ? "active" : ""}`}
                      onClick={() => setStudioViewMode("3d")}
                    >
                      3D Model
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${studioViewMode === "photo" ? "active" : ""}`}
                      onClick={() => setStudioViewMode("photo")}
                    >
                      Real Photo
                    </button>
                    {(["quarter", "side", "front", "rear"] as CameraPreset[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`pill-btn ${studioViewMode === "3d" && cameraPreset === preset ? "active" : ""}`}
                        onClick={() => {
                          setStudioViewMode("3d");
                          setCameraPreset(preset);
                        }}
                      >
                        {preset === "quarter"
                          ? "3/4 View"
                          : preset.charAt(0).toUpperCase() + preset.slice(1)}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`pill-btn ${autoRotate ? "active" : ""}`}
                      onClick={() => setAutoRotate((v) => !v)}
                    >
                      <RotateCw size={13} /> Spin
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${headlightsOn ? "active" : ""}`}
                      onClick={() => setHeadlightsOn((v) => !v)}
                    >
                      <Lightbulb size={13} /> Lights
                    </button>
                  </div>

                  <div className="studio-swatches" aria-label="3D paint finishes">
                    {studioCar.colors.map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        title={col.name}
                        aria-label={`Paint ${studioCar.name} ${col.name}`}
                        className={`swatch ${studioColorHex === col.hex ? "active" : ""}`}
                        style={{ backgroundColor: col.hex }}
                        onClick={() =>
                          setSelectedColors((prev) => ({ ...prev, [studioCar.id]: col.hex }))
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="studio-car-switcher" aria-label="Switch 3D showroom model">
                  {cars.map((car) => (
                    <button
                      key={car.id}
                      type="button"
                      className={`studio-car-chip ${car.id === studioCar.id ? "active" : ""}`}
                      onClick={() => setStudioCarId(car.id)}
                    >
                      {car.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Inventory Marketplace */}
        <section className="section" id="inventory">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Live Marketplace &bull; {selectedCity}</span>
                <h2>Popular New &amp; Certified Used Cars</h2>
              </div>
              <p className="section-desc">
                Check Ex-Showroom &amp; On-Road prices in {selectedCity}, compare up to 3 cars side-by-side, or inspect in 3D.
              </p>
            </div>

            <div className="inventory-controls">
              <div className="filter-tabs" role="tablist" aria-label="Filter cars">
                {(["ALL", "NEW", "USED"] as const).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    className={`filter-btn ${conditionFilter === cond ? "active" : ""}`}
                    onClick={() => setConditionFilter(cond)}
                  >
                    {cond === "ALL" ? "All Stock" : cond === "NEW" ? "New Cars" : "Certified Used"}
                  </button>
                ))}
                {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-btn ${category === cat ? "active" : ""}`}
                    onClick={() => setCategory((prev) => (prev === cat ? "All" : cat))}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="search-sort-group">
                <select
                  aria-label="Filter by budget"
                  className="input-control"
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>

                <input
                  type="search"
                  aria-label="Search cars"
                  className="input-control"
                  placeholder="Search Audi, BMW, Jeep, Ferrari..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  aria-label="Sort vehicles"
                  className="input-control"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="featured">Sort: Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="hp-desc">Power: Highest BHP</option>
                </select>
              </div>
            </div>

            <div className="results-bar">
              <span>
                Showing {filteredCars.length} of {cars.length} cars in {selectedCity}
              </span>
              <span className="db-badge">
                <Database size={13} />
                {dataSource === "postgresql" ? "Connected to PostgreSQL" : "Instant Catalog Ready"}
              </span>
            </div>

            <div className="car-grid">
              {filteredCars.map((car) => {
                const activeHex = selectedColors[car.id] ?? car.colors[0]?.hex ?? "#2563eb";
                const onRoadInfo = estimateOnRoadPrice(
                  car.price,
                  selectedCity,
                  car.fuel,
                  car.condition
                );
                const isCompared = compareIds.includes(car.id);

                return (
                  <article className="car-card" key={car.id}>
                    <div className="car-photo-wrap">
                      <img
                        src={car.imageUrl}
                        alt={`${car.year} ${car.name}`}
                        className="car-photo"
                        loading="lazy"
                      />
                      <span className={`car-tag ${car.condition === "USED" ? "used" : ""}`}>
                        {car.condition === "USED" ? "CERTIFIED USED" : car.category}
                      </span>
                      <button
                        type="button"
                        className={`compare-toggle ${isCompared ? "active" : ""}`}
                        onClick={() => toggleCompare(car.id)}
                      >
                        <GitCompareArrows size={13} />
                        {isCompared ? "Added" : "Compare"}
                      </button>
                    </div>

                    <div className="car-card-body">
                      <div className="car-card-top">
                        <h3>{car.name}</h3>
                        <div className="car-subtitle">
                          {car.year} &bull; {car.fuel}
                          {car.condition === "USED" && car.mileageKm
                            ? ` • ${car.mileageKm.toLocaleString("en-IN")} km`
                            : ""}
                        </div>
                      </div>

                      <div className="price-block">
                        <div className="car-price">{car.priceLabel || formatInrShort(car.price)}</div>
                        <div className="on-road-note">
                          On-Road {selectedCity}: {formatInrShort(onRoadInfo.onRoad)}
                        </div>
                      </div>

                      <div className="car-specs-mini">
                        <div>
                          <span>Power</span>
                          <strong>{car.horsepower} BHP</strong>
                        </div>
                        <div>
                          <span>Efficiency</span>
                          <strong>{car.rangeOrMpg}</strong>
                        </div>
                        <div>
                          <span>Seating</span>
                          <strong>{car.seating} Seats</strong>
                        </div>
                      </div>

                      <div className="car-swatches" aria-label={`Colors for ${car.name}`}>
                        {car.colors.map((col) => (
                          <button
                            key={col.hex}
                            type="button"
                            title={col.name}
                            aria-label={`Select ${col.name} for ${car.name}`}
                            className={`swatch ${activeHex === col.hex ? "active" : ""}`}
                            style={{ backgroundColor: col.hex }}
                            onClick={() =>
                              setSelectedColors((prev) => ({ ...prev, [car.id]: col.hex }))
                            }
                          />
                        ))}
                      </div>

                      <div className="car-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setModalCar(car)}
                        >
                          On-Road Breakup
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => jumpToTestDrive(car)}
                        >
                          Get Offers / Drive
                        </button>
                      </div>

                      <div className="car-actions-3d">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm btn-full"
                          onClick={() => inspectIn3D(car)}
                        >
                          <Box size={15} /> View in 360° 3D Studio
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredCars.length === 0 && (
                <div className="card" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                  <h3>No matching cars found</h3>
                  <p style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>
                    Reset your filters to view all New &amp; Certified Used vehicles.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setConditionFilter("ALL");
                      setCategory("All");
                      setBudgetFilter("ALL");
                      setSearch("");
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* INR EMI Calculator */}
        <section className="section section-alt" id="financing">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">
                  <BadgeIndianRupee size={14} /> Auto Finance India
                </span>
                <h2>Car Loan &amp; EMI Calculator (₹)</h2>
              </div>
              <p className="section-desc">
                Select any vehicle to calculate On-Road EMI in {selectedCity} with adjustable down payment &amp; bank interest.
              </p>
            </div>

            <div className="finance-grid">
              <div className="card">
                <div className="form-group">
                  <label htmlFor="financeCarSelect">Select Vehicle (Loads On-Road Price)</label>
                  <select
                    id="financeCarSelect"
                    className="input-control"
                    value={financeCarId}
                    onChange={(e) => handleSelectFinanceCar(e.target.value)}
                  >
                    {cars.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.name} ({formatInrShort(car.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="vehiclePrice">On-Road / Vehicle Price</label>
                    <span className="value-pill">{formatInrShort(vehiclePrice)}</span>
                  </div>
                  <input
                    id="vehiclePrice"
                    type="range"
                    min={2000000}
                    max={50000000}
                    step={100000}
                    value={vehiclePrice}
                    onChange={(e) => setVehiclePrice(Number(e.target.value))}
                  />
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="downPayment">Down Payment</label>
                    <span className="value-pill">{formatInrShort(emiStats.clampedDown)}</span>
                  </div>
                  <input
                    id="downPayment"
                    type="range"
                    min={0}
                    max={25000000}
                    step={100000}
                    value={emiStats.clampedDown}
                    onChange={(e) => setDownPayment(Number(e.target.value))}
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="loanTerm">Loan Tenure</label>
                    <select
                      id="loanTerm"
                      className="input-control"
                      value={loanTerm}
                      onChange={(e) => setLoanTerm(Number(e.target.value))}
                    >
                      <option value={24}>24 Months (2 Years)</option>
                      <option value={36}>36 Months (3 Years)</option>
                      <option value={48}>48 Months (4 Years)</option>
                      <option value={60}>60 Months (5 Years)</option>
                      <option value={84}>84 Months (7 Years)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="interestRate">Bank Interest Rate (% p.a.)</label>
                    <input
                      id="interestRate"
                      type="number"
                      className="input-control"
                      min={0}
                      max={20}
                      step={0.1}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>

              <div className="card">
                <span className="eyebrow">Estimated Monthly EMI</span>
                <div className="monthly-amount">
                  {formatInr(emiStats.monthly)}
                  <span>/mo</span>
                </div>

                <dl className="finance-breakdown">
                  <div>
                    <dt>Loan Amount</dt>
                    <dd>{formatInr(emiStats.principal)}</dd>
                  </div>
                  <div>
                    <dt>Total Interest Payable</dt>
                    <dd>{formatInr(emiStats.totalInterest)}</dd>
                  </div>
                  <div>
                    <dt>Total Amount Payable</dt>
                    <dd>{formatInr(emiStats.totalPayable)}</dd>
                  </div>
                </dl>

                <a
                  href="#test-drive"
                  className="btn btn-primary btn-full"
                  onClick={() => setBookingCarId(financeCarId)}
                >
                  Apply for Loan Offer &amp; Test Drive
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Sell Your Car Valuation */}
        <section className="section" id="sell-car">
          <div className="container test-drive-grid">
            <div>
              <span className="eyebrow">
                <ShieldCheck size={14} /> Instant Used Car Valuation
              </span>
              <h2>Sell Your Car at Best Price</h2>
              <p style={{ color: "var(--text-muted)" }}>
                Enter your car details to get an instant resale valuation in {selectedCity} and schedule a free doorstep inspection. Your request is stored in PostgreSQL.
              </p>
              <ul className="showroom-details">
                <li>
                  <strong>Instant Offer:</strong> Fair market price range based on brand, year &amp; km
                </li>
                <li>
                  <strong>Free RC Transfer:</strong> Zero paperwork hassle across India
                </li>
                <li>
                  <strong>Same-Day Payment:</strong> Instant bank transfer upon inspection
                </li>
              </ul>
            </div>

            <form className="card" onSubmit={handleSellCarSubmit} noValidate>
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="sellBrand">Car Brand</label>
                  <select
                    id="sellBrand"
                    className="input-control"
                    value={sellBrand}
                    onChange={(e) => setSellBrand(e.target.value)}
                  >
                    {[
                      "Maruti Suzuki",
                      "Hyundai",
                      "Tata",
                      "Mahindra",
                      "Toyota",
                      "Honda",
                      "Kia",
                      "BMW",
                      "Mercedes-Benz"
                    ].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="sellModel">Model &amp; Variant</label>
                  <input
                    id="sellModel"
                    type="text"
                    className="input-control"
                    value={sellModel}
                    onChange={(e) => setSellModel(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="sellYear">Registration Year</label>
                  <input
                    id="sellYear"
                    type="number"
                    min={2005}
                    max={2026}
                    className="input-control"
                    value={sellYear}
                    onChange={(e) => setSellYear(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="sellFuel">Fuel Type</label>
                  <select
                    id="sellFuel"
                    className="input-control"
                    value={sellFuel}
                    onChange={(e) =>
                      setSellFuel(
                        e.target.value as "Petrol" | "Diesel" | "CNG" | "Electric" | "Hybrid"
                      )
                    }
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="sellKm">Kilometers Driven</label>
                  <input
                    id="sellKm"
                    type="number"
                    min={0}
                    max={500000}
                    className="input-control"
                    value={sellKm}
                    onChange={(e) => setSellKm(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="sellPhone">Mobile Number</label>
                  <input
                    id="sellPhone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="input-control"
                    value={sellPhone}
                    onChange={(e) => setSellPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="sellName">Your Name</label>
                <input
                  id="sellName"
                  type="text"
                  placeholder="Rohan Sharma"
                  className="input-control"
                  value={sellName}
                  onChange={(e) => setSellName(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-accent-warm btn-full"
                disabled={sellSubmitting}
              >
                {sellSubmitting ? "Calculating Valuation..." : "Get Instant Valuation"}
              </button>

              {sellFeedback && (
                <div className={`form-feedback ${sellFeedback.type}`} role="status">
                  {sellFeedback.message}
                </div>
              )}
            </form>
          </div>
        </section>

        {/* Test Drive Booking */}
        <section className="section section-alt" id="test-drive">
          <div className="container test-drive-grid">
            <div>
              <span className="eyebrow">Dealership Appointments</span>
              <h2>Book a Test Drive in {selectedCity}</h2>
              <p style={{ color: "var(--text-muted)" }}>
                Schedule a showroom visit or doorstep test drive. Bookings are validated via Next.js API routes and persisted in PostgreSQL.
              </p>

              <ul className="showroom-details">
                <li>
                  <strong>Flagship Hub:</strong> CyberHub &amp; Worli Experience Centers
                </li>
                <li>
                  <strong>Showroom Hours:</strong> Daily 10:00 AM – 8:30 PM IST
                </li>
                <li>
                  <strong>Sales Desk:</strong> +91 1800-200-4910 &bull; sales@apexindia.example
                </li>
              </ul>
            </div>

            <form className="card" onSubmit={handleBookingSubmit} noValidate>
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="customerName">Full Name</label>
                  <input
                    id="customerName"
                    type="text"
                    className="input-control"
                    placeholder="Priya Verma"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="customerEmail">Email Address</label>
                  <input
                    id="customerEmail"
                    type="email"
                    className="input-control"
                    placeholder="priya@example.com"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="customerPhone">Mobile Number</label>
                  <input
                    id="customerPhone"
                    type="tel"
                    className="input-control"
                    placeholder="+91 98111 22334"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="bookingDate">Preferred Date</label>
                  <input
                    id="bookingDate"
                    type="date"
                    className="input-control"
                    min={getTodayIso()}
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="bookingCarSelect">Select Car</label>
                <select
                  id="bookingCarSelect"
                  className="input-control"
                  value={bookingCarId}
                  onChange={(e) => setBookingCarId(e.target.value)}
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name} ({formatInrShort(car.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="bookingNotes">Notes (Optional)</label>
                <textarea
                  id="bookingNotes"
                  rows={3}
                  className="input-control"
                  placeholder="Variant preference, exchange car, or doorstep visit..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={bookingSubmitting}
              >
                {bookingSubmitting ? "Confirming Booking..." : "Confirm Test Drive"}
              </button>

              {bookingResult && (
                <div
                  className={`form-feedback ${bookingResult.type}`}
                  role="status"
                  aria-live="polite"
                >
                  {bookingResult.message}
                </div>
              )}
            </form>
          </div>
        </section>
        {/* Latest Auto News Preview */}
        <section className="section" id="auto-news">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">
                  <Newspaper size={14} /> Automotive Headlines
                </span>
                <h2>Latest Car News, EV Updates &amp; Reviews</h2>
              </div>
              <Link href="/news" className="btn btn-outline btn-sm">
                View All Car News &rarr;
              </Link>
            </div>

            <div className="car-grid">
              {AUTOMOTIVE_NEWS.slice(0, 3).map((article) => (
                <article className="car-card" key={article.id}>
                  <div className="car-photo-wrap">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="car-photo"
                      loading="lazy"
                    />
                    <span className="car-tag">{article.category}</span>
                  </div>
                  <div className="car-card-body">
                    <div className="news-meta">
                      <span>{article.publishedAt}</span>
                      <span>&bull; {article.readTime}</span>
                    </div>
                    <h3 style={{ fontSize: "1.05rem", marginBottom: "0.45rem" }}>{article.title}</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", marginTop: 0 }}>
                      {article.summary}
                    </p>
                    <Link
                      href="/news"
                      className="btn btn-outline btn-sm btn-full"
                      style={{ marginTop: "auto" }}
                    >
                      Read in News Section
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            &copy; {new Date().getFullYear()} Apex Motors India. Next.js 3D Showroom + PostgreSQL.
          </p>
          <div className="footer-links">
            <a href="#studio-3d">3D Studio</a>
            <a href="#inventory">New &amp; Used Cars</a>
            <a href="#financing">EMI Calculator</a>
            <a href="#sell-car">Sell Car</a>
            <Link href="/news">Car News</Link>
            <Link href="/admin">Dealer Admin</Link>
          </div>
        </div>
      </footer>

      <CarAiAssistant
        selectedCity={selectedCity}
        hasCompareBar={compareCars.length > 0}
        onInspect3D={inspectIn3D}
        onOpenSpecs={(car) => setModalCar(car)}
      />

      {/* Floating Compare Bar */}
      {compareCars.length > 0 && (
        <div className="compare-bar" role="region" aria-label="Car comparison tray">
          <div className="compare-chips">
            {compareCars.map((car) => (
              <span className="compare-chip" key={car.id}>
                {car.name}
                <button
                  type="button"
                  aria-label={`Remove ${car.name} from comparison`}
                  onClick={() => toggleCompare(car.id)}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setCompareIds([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={compareCars.length < 2}
              onClick={() => setCompareModalOpen(true)}
            >
              Compare ({compareCars.length}/3)
            </button>
          </div>
        </div>
      )}

      {/* On-Road & Specs Modal */}
      {modalCar && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalCar(null);
          }}
        >
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <button
              type="button"
              className="modal-close"
              aria-label="Close vehicle details"
              onClick={() => setModalCar(null)}
            >
              &times;
            </button>

            <span className="eyebrow">
              {modalCar.year} &bull; {modalCar.brand} &bull; {modalCar.condition}
            </span>
            <h2 id="modalTitle">{modalCar.name}</h2>
            <p style={{ color: "var(--text-muted)", marginTop: 0 }}>{modalCar.description}</p>

            <div className="car-photo-wrap" style={{ borderRadius: "10px", marginBottom: "1rem" }}>
              <img src={modalCar.imageUrl} alt={modalCar.name} className="car-photo" />
            </div>

            {(() => {
              const breakup = estimateOnRoadPrice(
                modalCar.price,
                selectedCity,
                modalCar.fuel,
                modalCar.condition
              );
              return (
                <div className="modal-spec-grid">
                  <div className="modal-spec-item">
                    <span>Ex-Showroom</span>
                    <strong>{formatInr(breakup.exShowroom)}</strong>
                  </div>
                  <div className="modal-spec-item">
                    <span>RTO &amp; Road Tax ({selectedCity})</span>
                    <strong>{formatInr(breakup.rtoAndTax)}</strong>
                  </div>
                  <div className="modal-spec-item">
                    <span>On-Road Price ({selectedCity})</span>
                    <strong style={{ color: "var(--cyan)" }}>{formatInr(breakup.onRoad)}</strong>
                  </div>
                  <div className="modal-spec-item">
                    <span>Engine / Power</span>
                    <strong>{modalCar.horsepower} BHP</strong>
                  </div>
                  <div className="modal-spec-item">
                    <span>Mileage / Range</span>
                    <strong>{modalCar.rangeOrMpg}</strong>
                  </div>
                  <div className="modal-spec-item">
                    <span>Transmission</span>
                    <strong>{modalCar.transmission}</strong>
                  </div>
                </div>
              );
            })()}

            {modalCar.highlights.length > 0 && (
              <div className="highlights-row">
                {modalCar.highlights.map((item) => (
                  <span key={item} className="highlight-pill">
                    {item}
                  </span>
                ))}
              </div>
            )}

            <div className="car-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const chosen = modalCar;
                  setModalCar(null);
                  inspectIn3D(chosen);
                }}
              >
                <Box size={16} /> View in 3D Studio
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => jumpToTestDrive(modalCar)}
              >
                Book Test Drive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Compare Modal */}
      {compareModalOpen && compareCars.length >= 2 && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCompareModalOpen(false);
          }}
        >
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="compareTitle">
            <button
              type="button"
              className="modal-close"
              aria-label="Close comparison"
              onClick={() => setCompareModalOpen(false)}
            >
              &times;
            </button>
            <span className="eyebrow">Side-by-Side Comparison</span>
            <h2 id="compareTitle">Compare Cars in {selectedCity}</h2>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Specification</th>
                    {compareCars.map((car) => (
                      <th key={car.id}>{car.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Ex-Showroom</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{formatInrShort(car.price)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>On-Road ({selectedCity})</td>
                    {compareCars.map((car) => (
                      <td key={car.id} style={{ color: "var(--cyan)", fontWeight: 700 }}>
                        {formatInrShort(
                          estimateOnRoadPrice(car.price, selectedCity, car.fuel, car.condition).onRoad
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Fuel Type</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.fuel}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Power</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.horsepower} BHP</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Efficiency / Range</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.rangeOrMpg}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Transmission</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.transmission}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Drivetrain</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.drivetrain}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Seating</td>
                    {compareCars.map((car) => (
                      <td key={car.id}>{car.seating} Seater</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
