"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Car, Database, RefreshCw, Wrench } from "lucide-react";
import { formatInrShort } from "@/lib/format-inr";

export type DbStatus = "connected" | "needs_setup" | "missing_env" | "connection_error";

export interface AdminBookingRow {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  city: string;
  carName: string;
  preferredDate: string;
  status: string;
}

export interface AdminSellRow {
  id: string;
  requestCode: string;
  sellerName: string;
  sellerPhone: string;
  city: string;
  brand: string;
  model: string;
  year: number;
  kmDriven: number;
  estimatedMin: number;
  estimatedMax: number;
}

interface AdminDashboardClientProps {
  dbStatus: DbStatus;
  dbErrorDetail: string | null;
  initialBookings: AdminBookingRow[];
  initialSellRequests: AdminSellRow[];
  carCount: number;
}

export default function AdminDashboardClient({
  dbStatus,
  dbErrorDetail,
  initialBookings,
  initialSellRequests,
  carCount
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<AdminBookingRow[]>(initialBookings);
  const [sellRequests, setSellRequests] = useState<AdminSellRow[]>(initialSellRequests);
  const [refreshing, setRefreshing] = useState(false);
  const [settingUp, setSettingUp] = useState(false);
  const [setupMessage, setSetupMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function refreshData() {
    setRefreshing(true);
    try {
      const [bRes, sRes] = await Promise.all([fetch("/api/bookings"), fetch("/api/sell-car")]);
      const bData = await bRes.json();
      const sData = await sRes.json();
      if (Array.isArray(bData.bookings)) setBookings(bData.bookings);
      if (Array.isArray(sData.requests)) setSellRequests(sData.requests);
      router.refresh();
    } finally {
      setRefreshing(false);
    }
  }

  async function runDatabaseSetup() {
    setSettingUp(true);
    setSetupMessage(null);
    try {
      const res = await fetch("/api/admin/setup", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setSetupMessage({ type: "error", text: data.error || "Database setup failed." });
        return;
      }
      setSetupMessage({ type: "success", text: data.message });
      await refreshData();
    } catch {
      setSetupMessage({ type: "error", text: "Network error while initializing database." });
    } finally {
      setSettingUp(false);
    }
  }

  async function updateBookingStatus(id: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED") {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <Link href="/" className="btn btn-outline btn-sm" style={{ marginBottom: "0.9rem" }}>
            <ArrowLeft size={14} /> Back to Showroom
          </Link>
          <span className="eyebrow">
            <Database size={14} /> Dealership Operations
          </span>
          <h1>Dealer Admin Dashboard</h1>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {(dbStatus === "connected" || dbStatus === "needs_setup") && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={runDatabaseSetup}
              disabled={settingUp}
            >
              <Wrench size={14} /> {settingUp ? "Syncing..." : "Sync DB Tables & 8 Cars"}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={refreshData}
            disabled={refreshing}
          >
            <RefreshCw size={14} /> {refreshing ? "Refreshing..." : "Refresh PostgreSQL Data"}
          </button>
        </div>
      </div>

      {dbStatus === "missing_env" && (
        <div className="form-feedback error" style={{ marginBottom: "1.5rem" }}>
          <strong>DATABASE_URL is missing in Vercel Environment Variables.</strong>
          <div style={{ marginTop: "0.45rem" }}>
            Open <strong>Vercel Dashboard → Your Project → Storage → Create Database (Neon Postgres)</strong>{" "}
            (or add <code>DATABASE_URL</code> in <strong>Settings → Environment Variables</strong>), then{" "}
            <strong>Redeploy</strong>.
          </div>
        </div>
      )}

      {dbStatus === "connection_error" && (
        <div className="form-feedback error" style={{ marginBottom: "1.5rem" }}>
          <strong>DATABASE_URL is set, but PostgreSQL could not be reached.</strong>
          <div style={{ marginTop: "0.4rem" }}>
            Verify your active Neon connection string in <strong>Vercel → Settings → Environment Variables</strong>{" "}
            (and local <code>.env</code>) and redeploy.
          </div>
          {dbErrorDetail && (
            <div style={{ marginTop: "0.45rem", fontSize: "0.8rem", opacity: 0.9 }}>
              Detail: {dbErrorDetail}
            </div>
          )}
        </div>
      )}

      {dbStatus === "needs_setup" && (
        <div className="card" style={{ marginBottom: "1.5rem", borderColor: "rgba(56, 189, 248, 0.45)" }}>
          <h3 style={{ marginBottom: "0.4rem" }}>PostgreSQL Connected — Ready to Initialize Tables</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
            Your <code>DATABASE_URL</code> is connected, but the showroom tables or new columns have not been created yet. Click below to create the tables and seed all 8 real cars directly from Vercel.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={runDatabaseSetup}
            disabled={settingUp}
          >
            <Wrench size={14} /> {settingUp ? "Initializing PostgreSQL..." : "Initialize PostgreSQL Tables & Seed Cars Now"}
          </button>
        </div>
      )}

      {setupMessage && (
        <div className={`form-feedback ${setupMessage.type}`} style={{ marginBottom: "1.5rem" }}>
          {setupMessage.text}
        </div>
      )}

      <div className="modal-spec-grid" style={{ marginBottom: "2rem" }}>
        <div className="card">
          <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Active Vehicles</span>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--cyan)" }}>
            <Car size={20} style={{ display: "inline", marginRight: "0.4rem" }} />
            {carCount}
          </div>
        </div>
        <div className="card">
          <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Test Drive Bookings</span>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--cyan)" }}>
            {bookings.length}
          </div>
        </div>
        <div className="card">
          <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Sell Car Leads</span>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--orange)" }}>
            {sellRequests.length}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <h2>Recent Test Drive Bookings</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>City</th>
                <th>Car</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.bookingCode}</td>
                  <td>{b.customerName}</td>
                  <td>{b.customerPhone}</td>
                  <td>{b.city}</td>
                  <td>{b.carName}</td>
                  <td>{b.preferredDate}</td>
                  <td>
                    <select
                      aria-label={`Status for ${b.bookingCode}`}
                      className="input-control"
                      style={{ padding: "0.3rem 0.5rem", fontSize: "0.8rem" }}
                      value={b.status}
                      onChange={(e) =>
                        updateBookingStatus(
                          b.id,
                          e.target.value as "CONFIRMED" | "COMPLETED" | "CANCELLED"
                        )
                      }
                    >
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ color: "var(--text-muted)", textAlign: "center" }}>
                    No bookings recorded in PostgreSQL yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Sell Your Car Valuation Leads</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Seller</th>
                <th>Phone</th>
                <th>City</th>
                <th>Car</th>
                <th>KM</th>
                <th>Estimated Range</th>
              </tr>
            </thead>
            <tbody>
              {sellRequests.map((s) => (
                <tr key={s.id}>
                  <td>{s.requestCode}</td>
                  <td>{s.sellerName}</td>
                  <td>{s.sellerPhone}</td>
                  <td>{s.city}</td>
                  <td>
                    {s.year} {s.brand} {s.model}
                  </td>
                  <td>{s.kmDriven.toLocaleString("en-IN")} km</td>
                  <td style={{ color: "var(--cyan)", fontWeight: 600 }}>
                    {formatInrShort(s.estimatedMin)} – {formatInrShort(s.estimatedMax)}
                  </td>
                </tr>
              ))}
              {sellRequests.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ color: "var(--text-muted)", textAlign: "center" }}>
                    No sell-car valuation requests recorded in PostgreSQL yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
