"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Car, Database, RefreshCw } from "lucide-react";
import { formatInrShort } from "@/lib/format-inr";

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
  dbConnected: boolean;
  initialBookings: AdminBookingRow[];
  initialSellRequests: AdminSellRow[];
  carCount: number;
}

export default function AdminDashboardClient({
  dbConnected,
  initialBookings,
  initialSellRequests,
  carCount
}: AdminDashboardClientProps) {
  const [bookings, setBookings] = useState<AdminBookingRow[]>(initialBookings);
  const [sellRequests, setSellRequests] = useState<AdminSellRow[]>(initialSellRequests);
  const [refreshing, setRefreshing] = useState(false);

  async function refreshData() {
    setRefreshing(true);
    try {
      const [bRes, sRes] = await Promise.all([fetch("/api/bookings"), fetch("/api/sell-car")]);
      const bData = await bRes.json();
      const sData = await sRes.json();
      if (Array.isArray(bData.bookings)) setBookings(bData.bookings);
      if (Array.isArray(sData.requests)) setSellRequests(sData.requests);
    } finally {
      setRefreshing(false);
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

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={refreshData}
          disabled={refreshing}
        >
          <RefreshCw size={14} /> {refreshing ? "Refreshing..." : "Refresh PostgreSQL Data"}
        </button>
      </div>

      {!dbConnected && (
        <div className="form-feedback error" style={{ marginBottom: "1.5rem" }}>
          PostgreSQL <code>DATABASE_URL</code> is not connected yet. Add <code>DATABASE_URL</code>{" "}
          in Vercel / <code>.env</code> and run <code>npx prisma db push && npm run db:seed</code>{" "}
          to manage live bookings and sell requests here.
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
