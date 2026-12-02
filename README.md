# Apex Motors — Full-Stack 3D Car Showroom (Next.js + Three.js + PostgreSQL + Vercel)

A full-stack, mobile-responsive, SEO-ready **3D Car Showroom** built with **Next.js 15 (App Router)**, **Three.js (WebGL)**, **Prisma ORM**, and **PostgreSQL**, ready for **VS Code** and **Vercel** deployment.

## Features

- **Interactive 3D Showroom Studio (Three.js)**: 360° touch/mouse orbit, pinch-to-zoom on mobile, camera angle presets (`3/4 View`, `Side`, `Front`, `Rear`), live metallic paint color switcher, turntable spin, and LED headlights toggle.
- **Backend REST API (Next.js Route Handlers)**:
  - `GET /api/cars` & `POST /api/cars` — Filter, search, sort, and manage showroom inventory.
  - `POST /api/bookings` & `GET /api/bookings` — Zod-validated test drive reservations stored in PostgreSQL with unique confirmation codes.
  - `GET /api/health` — Live health and PostgreSQL connection status.
- **PostgreSQL + Prisma ORM**: Full relational schema (`Car` and `TestDriveBooking`) plus automatic fallback catalog so first-time previews work immediately even before attaching a database.
- **Mobile & Search Engine Ready**: Responsive layout, OpenGraph/Twitter metadata, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, and JSON-LD `AutoDealer` structured data.

## Run Locally in VS Code

1. Open `car-showroom-website` in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and add your PostgreSQL `DATABASE_URL` (local PostgreSQL, Neon, Supabase, or Vercel Postgres).
4. Push schema and seed sample vehicles:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel (Live Link + Mobile + Search)

1. Push this project folder to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Add a PostgreSQL database (Vercel Storage -> Postgres/Neon, or paste a free Neon `DATABASE_URL` into Vercel **Project Settings -> Environment Variables**).
4. Add `NEXT_PUBLIC_SITE_URL` set to your `https://<your-app>.vercel.app` URL.
5. Click **Deploy**.
6. Once deployed, push the schema and seed the cloud database once from your VS Code terminal:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
   (Or run the SQL in `sql/schema.sql` in your PostgreSQL console.)
