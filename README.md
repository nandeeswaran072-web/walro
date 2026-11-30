# WALRO 2.0 — Independent Wallpaper Discovery & Creator-Commerce Platform

![WALRO Banner](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80)

WALRO is a contemporary digital wallpaper discovery and creator-commerce web platform. Designed with an editorial art-gallery aesthetic, OLED dark themes, and an auditable 85/15 creator revenue split calculated strictly in integer paise.

---

## 🌟 Product Experiences

| Experience | Route | Highlights |
| :--- | :--- | :--- |
| **Discover (Homepage)** | `/` | Immersive 4K hero artwork spotlight, curated editorial themes, trending creations, free discoveries, and featured creator spotlights. |
| **Explore Gallery** | `/explore` | Real-time live search, 16 aesthetic category filter pills, Free vs Premium filters, price/popularity sorting, and responsive staggered grids. |
| **Wallpaper Studio** | `/wallpaper/[id]` | Lossless inspection, technical EXIF specifications (Resolution, Aspect Ratio, File Size), creator profile, 4K download action, and content reporting. |
| **Creator Space** | `/creator` | One-time ₹30 registration fee verification, analytics dashboard, sales & download telemetry, and instant wallpaper publishing. |
| **Creator Upload Studio** | `/creator/upload` | Drag-and-drop 4K uploader, resolution detection, tags, individual pricing (₹10 - ₹100 or Free), and immediate publishing. |
| **Wallet & Payouts** | `/creator/payouts` | Real-time integer paise wallet, ₹200 (20,000 paise) minimum payout threshold, and UPI / Bank transfer withdrawal requests. |
| **Customer Library** | `/library` | Verified 4K original download entitlements, saved favorites, download logs, and purchase receipts. |
| **Operations Admin** | `/admin` | 12-metric real-time telemetry, wallpaper moderation status, DMCA abuse reports, category editor, and creator payout reviews. |

---

## 🛡️ Business Model & Financial Guardrails

- **Individual Artwork Sales**: Clean customer checkout with direct 4K master downloads.
- **85% Creator / 15% Platform Split**: Net proceeds are distributed automatically to creator wallets upon verified purchase.
- **Strict Integer Paise Ledger**: All balances and transactions are calculated in integer paise ($₹1 = 100\text{ paise}$) to avoid floating-point rounding errors.
- **Recurring ₹30/Month Creator Subscription Pass**: Billed ₹30 monthly (3,000 paise) safely via Razorpay with 30-day renewal cycle to maintain verified creator publishing privileges.
- **₹200 Minimum Payout Threshold**: Enforced via atomic database locks and balance validation for UPI and bank disbursements.
- **Anti-Screenshot DRM & Content Protection**: Multi-layer protection including PrintScreen capture, OS Snipping Tool defocus trap, clipboard sanitization, and indelible diagonal watermarking.
- **Private 4K Asset Vault**: Premium original 4K assets are encrypted and delivered exclusively via verified entitlement tokens.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v24 LTS recommended)
- **npm** or **pnpm**

### 2. Installation
```bash
# Install dependencies
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Configure your Supabase public credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://gyznrhfwolbujuyzbvgt.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
PORT=3001
NEXT_PUBLIC_SITE_URL=http://localhost:3001
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_walro_demo
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3001](http://localhost:3001) in your browser.

### 5. Running Automated Customer Journey Tests
```bash
npm test
```
Runs the 43-assertion verification suite covering all 12 core journeys (Discovery, Search, Authentication, Creator ₹30 Fee, Uploads, Purchases, Entitlement, 85/15 Math, Refunds, Role Authorization, and Mobile Schema Compatibility).

### 6. Production Compilation
```bash
npm run build
npm run start
```

---

## 📂 Project Architecture

```
walro_web/
├── src/
│   ├── app/
│   │   ├── page.tsx               # Discover (Homepage)
│   │   ├── layout.tsx             # Root Layout, Metadata & Navigation
│   │   ├── globals.css            # Dark OLED Styling & Tailwind
│   │   ├── explore/page.tsx       # Search & Filter Gallery
│   │   ├── wallpaper/[id]/page.tsx# Wallpaper Studio & Entitlements
│   │   ├── creator/               # Creator Space, Upload & Payouts
│   │   ├── library/page.tsx       # Customer Library & Order Receipts
│   │   ├── admin/page.tsx         # Operational Administration Portal
│   │   ├── login/page.tsx         # Authentication & Demo Personas
│   │   ├── sitemap.ts             # SEO Dynamic Sitemap
│   │   ├── robots.ts              # SEO Crawler Rules
│   │   └── api/                   # Server-side Checkout, Download & Registration
│   ├── components/                # Modular Reusable React Components
│   └── lib/                       # Types, Currency Math, Store & Supabase Client
├── public/                        # Static Assets & Icons
├── test_walro_journey.ts          # End-to-End Automated Test Suite
└── package.json
```

---

## 🚢 Deployment to Vercel

1. Push code to your Git repository.
2. Import project into [Vercel](https://vercel.com).
3. Set the Root Directory to `walro_web` (or root if deploying from `F:\WALRO WEBSITE`).
4. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
5. Click **Deploy**.
