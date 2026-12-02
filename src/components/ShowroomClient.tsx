"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Calculator,
  CalendarCheck,
  Database,
  Lightbulb,
  Menu,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Truck,
  X
} from "lucide-react";
import type { CarItem } from "@/types/car";
import CarShowroom3D, { type CameraPreset } from "./CarShowroom3D";
import { CarThumbnailSvg } from "./CarThumbnailSvg";

interface ShowroomClientProps {
  initialCars: CarItem[];
  dataSource: "postgresql" | "seed-fallback";
}

const CATEGORIES = ["All", "Electric", "SUV", "Sedan", "Sports"] as const;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function formatMoney(value: number): string {
  return currency.format(Math.round(value));
}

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

  // Inventory filter state
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  // Modal state
  const [modalCar, setModalCar] = useState<CarItem | null>(null);

  // Financing state
  const [financeCarId, setFinanceCarId] = useState<string>(initialCars[0]?.id ?? "");
  const [vehiclePrice, setVehiclePrice] = useState<number>(initialCars[0]?.price ?? 84900);
  const [downPayment, setDownPayment] = useState<number>(15000);
  const [loanTerm, setLoanTerm] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(5.9);

  // Booking form state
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
      const matchesCat = category === "All" || car.category === category;
      const matchesSearch =
        !q ||
        car.name.toLowerCase().includes(q) ||
        car.category.toLowerCase().includes(q) ||
        car.fuel.toLowerCase().includes(q) ||
        car.drivetrain.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "hp-desc") return b.horsepower - a.horsepower;
      return Number(b.featured) - Number(a.featured);
    });
  }, [cars, category, search, sort]);

  const emiStats = useMemo(() => {
    const clampedDown = Math.min(downPayment, Math.max(0, vehiclePrice - 1000));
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

  function handleSelectFinanceCar(carId: string) {
    setFinanceCarId(carId);
    const match = cars.find((c) => c.id === carId);
    if (match) {
      setVehiclePrice(match.price);
      if (downPayment >= match.price) {
        setDownPayment(Math.round(match.price * 0.15));
      }
    }
  }

  function inspectIn3D(car: CarItem) {
    setStudioCarId(car.id);
    setCameraPreset("quarter");
    document.getElementById("studio-3d")?.scrollIntoView({ behavior: "smooth" });
  }

  function jumpToTestDrive(car: CarItem) {
    setBookingCarId(car.id);
    setModalCar(null);
    document.getElementById("test-drive")?.scrollIntoView({ behavior: "smooth" });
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
        message: `Booking ${data.booking.bookingCode} confirmed for ${data.booking.carName} on ${data.booking.preferredDate}. ${storageNote}`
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
          <a href="#top" className="brand">
            <span className="brand-mark" aria-hidden="true">
              A
            </span>
            <span>
              APEX <strong>MOTORS</strong>
            </span>
          </a>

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
              <a href="#studio-3d" onClick={() => setMenuOpen(false)}>
                3D Studio
              </a>
            </li>
            <li>
              <a href="#inventory" onClick={() => setMenuOpen(false)}>
                Inventory
              </a>
            </li>
            <li>
              <a href="#financing" onClick={() => setMenuOpen(false)}>
                Financing
              </a>
            </li>
            <li>
              <a
                href="#test-drive"
                className="btn btn-sm btn-primary"
                onClick={() => setMenuOpen(false)}
              >
                Book Test Drive
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main>
        {/* Hero + Interactive 3D Studio */}
        <section className="hero" id="studio-3d">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> 2026 Interactive 3D Showroom
              </span>
              <h1>Experience Next-Gen Vehicles in Real-Time 3D</h1>
              <p className="hero-subtitle">
                Rotate 360° on any phone or desktop, customize metallic finishes, compare live
                specifications, calculate monthly financing, and reserve your private test drive.
              </p>

              <div className="hero-actions">
                <a href="#inventory" className="btn btn-primary">
                  Browse Full Fleet
                </a>
                <a href="#financing" className="btn btn-outline">
                  <Calculator size={16} /> EMI Calculator
                </a>
              </div>

              <div className="hero-stats">
                <div>
                  <strong>360° WebGL</strong>
                  <span>Mobile &amp; Desktop 3D</span>
                </div>
                <div>
                  <strong>PostgreSQL</strong>
                  <span>Live Inventory &amp; Bookings</span>
                </div>
                <div>
                  <strong>7-Day</strong>
                  <span>Exchange Guarantee</span>
                </div>
              </div>
            </div>

            {studioCar && (
              <div className="studio-shell">
                <div className="studio-topbar">
                  <div className="studio-title-wrap">
                    <span>
                      {studioCar.year} &bull; {studioCar.category} &bull; {studioCar.horsepower} HP
                    </span>
                    <h2>{studioCar.name}</h2>
                  </div>
                  <div className="studio-price-tag">{formatMoney(studioCar.price)}</div>
                </div>

                <CarShowroom3D
                  bodyStyle={studioCar.bodyStyle}
                  colorHex={studioColorHex}
                  autoRotate={autoRotate}
                  headlightsOn={headlightsOn}
                  cameraPreset={cameraPreset}
                />

                <div className="studio-controls">
                  <div className="camera-pills" role="group" aria-label="3D camera angles">
                    {(["quarter", "side", "front", "rear"] as CameraPreset[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`pill-btn ${cameraPreset === preset ? "active" : ""}`}
                        onClick={() => setCameraPreset(preset)}
                      >
                        {preset === "quarter" ? "3/4 View" : preset.charAt(0).toUpperCase() + preset.slice(1)}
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

        {/* Inventory Section */}
        <section className="section" id="inventory">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Showroom Stock</span>
                <h2>Featured Inventory</h2>
              </div>
              <p className="section-desc">
                Tap any vehicle to inspect it inside the 3D Studio, preview paint colors, or book a test drive.
              </p>
            </div>

            <div className="inventory-controls">
              <div className="filter-tabs" role="tablist" aria-label="Filter by category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    className={`filter-btn ${category === cat ? "active" : ""}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="search-sort-group">
                <label className="sr-only" htmlFor="searchInput">
                  Search vehicles
                </label>
                <input
                  id="searchInput"
                  type="search"
                  className="input-control"
                  placeholder="Search model, fuel, drivetrain..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <label className="sr-only" htmlFor="sortSelect">
                  Sort vehicles
                </label>
                <select
                  id="sortSelect"
                  className="input-control"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="hp-desc">Power: Highest HP</option>
                </select>
              </div>
            </div>

            <div className="results-bar">
              <span>
                Showing {filteredCars.length} of {cars.length} vehicles
              </span>
              <span className="db-badge">
                <Database size={13} />
                {dataSource === "postgresql" ? "Connected to PostgreSQL" : "Instant Catalog Ready"}
              </span>
            </div>

            <div className="car-grid">
              {filteredCars.map((car) => {
                const activeHex = selectedColors[car.id] ?? car.colors[0]?.hex ?? "#2563eb";
                return (
                  <article className="car-card" key={car.id}>
                    <div className="car-visual">
                      <span className="car-tag">{car.category}</span>
                      <CarThumbnailSvg bodyStyle={car.bodyStyle} colorHex={activeHex} />
                    </div>

                    <div className="car-card-body">
                      <div className="car-card-top">
                        <div>
                          <h3>{car.name}</h3>
                          <div className="car-subtitle">
                            {car.year} &bull; {car.fuel}
                          </div>
                        </div>
                        <div className="car-price">{formatMoney(car.price)}</div>
                      </div>

                      <div className="car-specs-mini">
                        <div>
                          <span>Power</span>
                          <strong>{car.horsepower} HP</strong>
                        </div>
                        <div>
                          <span>0-60 mph</span>
                          <strong>{car.acceleration}</strong>
                        </div>
                        <div>
                          <span>Efficiency</span>
                          <strong>{car.rangeOrMpg}</strong>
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
                          View Specs
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => jumpToTestDrive(car)}
                        >
                          Test Drive
                        </button>
                      </div>

                      <div className="car-actions-3d">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm btn-full"
                          onClick={() => inspectIn3D(car)}
                        >
                          <Box size={15} /> Open in 3D Studio
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredCars.length === 0 && (
                <div className="card" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                  <h3>No matching vehicles found</h3>
                  <p style={{ color: "var(--text-muted)", marginBottom: 0 }}>
                    Try clearing your search or selecting another body style.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Financing Section */}
        <section className="section section-alt" id="financing">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Instant Estimates</span>
                <h2>Financing &amp; EMI Calculator</h2>
              </div>
              <p className="section-desc">
                Customize your down payment, term length, and APR for real-time monthly pricing.
              </p>
            </div>

            <div className="finance-grid">
              <div className="card">
                <div className="form-group">
                  <label htmlFor="financeCarSelect">Select Vehicle</label>
                  <select
                    id="financeCarSelect"
                    className="input-control"
                    value={financeCarId}
                    onChange={(e) => handleSelectFinanceCar(e.target.value)}
                  >
                    {cars.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.name} ({formatMoney(car.price)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="vehiclePrice">Vehicle Price</label>
                    <span className="value-pill">{formatMoney(vehiclePrice)}</span>
                  </div>
                  <input
                    id="vehiclePrice"
                    type="range"
                    min={35000}
                    max={160000}
                    step={500}
                    value={vehiclePrice}
                    onChange={(e) => setVehiclePrice(Number(e.target.value))}
                  />
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="downPayment">Down Payment</label>
                    <span className="value-pill">{formatMoney(emiStats.clampedDown)}</span>
                  </div>
                  <input
                    id="downPayment"
                    type="range"
                    min={0}
                    max={80000}
                    step={500}
                    value={emiStats.clampedDown}
                    onChange={(e) => setDownPayment(Number(e.target.value))}
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="loanTerm">Loan Term</label>
                    <select
                      id="loanTerm"
                      className="input-control"
                      value={loanTerm}
                      onChange={(e) => setLoanTerm(Number(e.target.value))}
                    >
                      <option value={36}>36 Months (3 Years)</option>
                      <option value={48}>48 Months (4 Years)</option>
                      <option value={60}>60 Months (5 Years)</option>
                      <option value={72}>72 Months (6 Years)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="interestRate">Annual APR (%)</label>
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

              <div className="card finance-summary">
                <div>
                  <span className="eyebrow">Estimated Monthly Payment</span>
                  <div className="monthly-amount">
                    {formatMoney(emiStats.monthly)}
                    <span>/mo</span>
                  </div>
                  <p className="finance-note">
                    Principal &amp; interest estimate before state taxes and registration.
                  </p>
                </div>

                <dl className="finance-breakdown">
                  <div>
                    <dt>Loan Principal</dt>
                    <dd>{formatMoney(emiStats.principal)}</dd>
                  </div>
                  <div>
                    <dt>Total Interest</dt>
                    <dd>{formatMoney(emiStats.totalInterest)}</dd>
                  </div>
                  <div>
                    <dt>Total Payable</dt>
                    <dd>{formatMoney(emiStats.totalPayable)}</dd>
                  </div>
                </dl>

                <a
                  href="#test-drive"
                  className="btn btn-primary btn-full"
                  onClick={() => setBookingCarId(financeCarId)}
                >
                  Lock In Quote &amp; Book Test Drive
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">The Apex Standard</span>
                <h2>Built Around Confidence</h2>
              </div>
            </div>

            <div className="benefits-grid">
              <article className="card">
                <div className="benefit-icon">
                  <ShieldCheck size={22} />
                </div>
                <h3>200-Point Diagnostics</h3>
                <p style={{ color: "var(--text-muted)", margin: 0 }}>
                  Every showroom vehicle passes battery, chassis, powertrain, and telemetry certification.
                </p>
              </article>
              <article className="card">
                <div className="benefit-icon">
                  <CalendarCheck size={22} />
                </div>
                <h3>PostgreSQL Reservations</h3>
                <p style={{ color: "var(--text-muted)", margin: 0 }}>
                  Instant API booking with unique confirmation codes stored securely in PostgreSQL.
                </p>
              </article>
              <article className="card">
                <div className="benefit-icon">
                  <Truck size={22} />
                </div>
                <h3>Enclosed Home Delivery</h3>
                <p style={{ color: "var(--text-muted)", margin: 0 }}>
                  Complete paperwork online and schedule insured delivery straight to your driveway.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Test Drive Form */}
        <section className="section section-alt" id="test-drive">
          <div className="container test-drive-grid">
            <div>
              <span className="eyebrow">Private Appointments</span>
              <h2>Book Your Test Drive</h2>
              <p style={{ color: "var(--text-muted)" }}>
                Submit your appointment below. Reservations are validated via our Next.js backend API
                and stored in PostgreSQL.
              </p>

              <ul className="showroom-details">
                <li>
                  <strong>Showroom:</strong> 480 Horizon Boulevard, Suite 100
                </li>
                <li>
                  <strong>Hours:</strong> Mon–Sat 9:00 AM – 8:00 PM | Sun 10:00 AM – 6:00 PM
                </li>
                <li>
                  <strong>Concierge:</strong> +1 (555) 234-8910 &bull; hello@apexmotors.example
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
                    placeholder="Alex Morgan"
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
                    placeholder="alex@example.com"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="customerPhone">Phone Number</label>
                  <input
                    id="customerPhone"
                    type="tel"
                    className="input-control"
                    placeholder="+1 555 019 2834"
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
                <label htmlFor="bookingCarSelect">Vehicle of Interest</label>
                <select
                  id="bookingCarSelect"
                  className="input-control"
                  value={bookingCarId}
                  onChange={(e) => setBookingCarId(e.target.value)}
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name} ({formatMoney(car.price)})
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
                  placeholder="Preferred time window, trade-in details..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={bookingSubmitting}
              >
                {bookingSubmitting ? "Confirming Reservation..." : "Confirm Test Drive"}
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
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>&copy; {new Date().getFullYear()} Apex Motors 3D Showroom. Built with Next.js, Three.js &amp; PostgreSQL.</p>
          <div className="footer-links">
            <a href="#studio-3d">3D Studio</a>
            <a href="#inventory">Inventory</a>
            <a href="#financing">Financing</a>
            <a href="#test-drive">Contact</a>
          </div>
        </div>
      </footer>

      {/* Specs Modal */}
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
              {modalCar.year} &bull; {modalCar.category}
            </span>
            <h2 id="modalTitle">{modalCar.name}</h2>
            <p style={{ color: "var(--text-muted)", marginTop: 0 }}>{modalCar.description}</p>

            <div className="car-visual" style={{ borderRadius: "10px", margin: "1rem 0" }}>
              <CarThumbnailSvg
                bodyStyle={modalCar.bodyStyle}
                colorHex={selectedColors[modalCar.id] ?? modalCar.colors[0]?.hex ?? "#2563eb"}
              />
            </div>

            <div className="modal-spec-grid">
              <div className="modal-spec-item">
                <span>Price</span>
                <strong>{formatMoney(modalCar.price)}</strong>
              </div>
              <div className="modal-spec-item">
                <span>Horsepower</span>
                <strong>{modalCar.horsepower} HP</strong>
              </div>
              <div className="modal-spec-item">
                <span>0-60 mph</span>
                <strong>{modalCar.acceleration}</strong>
              </div>
              <div className="modal-spec-item">
                <span>Range / MPG</span>
                <strong>{modalCar.rangeOrMpg}</strong>
              </div>
              <div className="modal-spec-item">
                <span>Drivetrain</span>
                <strong>{modalCar.drivetrain}</strong>
              </div>
              <div className="modal-spec-item">
                <span>Transmission</span>
                <strong>{modalCar.transmission}</strong>
              </div>
            </div>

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
                <Box size={16} /> Inspect in 3D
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
    </>
  );
}
