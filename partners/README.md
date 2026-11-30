# Lems Technologies — Partners & Investors Portal

A high-performance, zero-cost Partners & Investors Dashboard built to match Lems Technologies' brand identity, typography, and styling.

Designed to deploy directly to **Netlify** or **Vercel** with **$0 monthly server or cPanel hosting fees**.

---

## 🚀 Key Features

1. **Brand-Matched Aesthetics**:
   - Styled with Lems Technologies' official **Poppins** typography, deep black (`#1B1B1B`), pristine background (`#FBFBFB`), and signature neon mint (`#10D07F`) and electric blue (`#0F9DED`) accents.
   - Includes Lems Technologies' pulsing status chips (`circle-shapes`) and pill controls.

2. **Zero-Server / Serverless Architecture**:
   - Deploy as a static Single Page Application (SPA) on **Netlify** or **Vercel** with unlimited bandwidth and free SSL.
   - Works immediately out-of-the-box with persistent local storage simulation.
   - Ready to connect to **Firebase (Free Spark Plan)** for cloud authentication and database with no code changes.

3. **Role-Based Access Control**:
   - **Executive Admin (`admin@lemstechnologies.com`)**:
     - Create new partner accounts (email, password, name, equity share %).
     - Modify or update partner equity percentages at any time.
     - Add/manage onboarded software products (licenses sold, price, gross revenue, net profit).
     - Add/manage SaaS products on ground (live status, MRR, ARR, subscribers, uptime).
     - Publish investor updates and executive notes.
   - **Partner / Investor**:
     - View personalized dashboard with **Their Calculated Earnings** based on their percentage share.
     - See company growth KPIs: Total net profit, software licenses sold, SaaS MRR/ARR.
     - Inspect all software products and live SaaS platforms with operational health states.
     - Access official **Dividend Statements** with printable executive PDF summary.
     - Interactive **Dividend Growth Projector** to model future returns.

4. **Multi-Currency Converter**:
   - Live switch between **USD ($)**, **NGN (₦)**, **EUR (€)**, and **GBP (£)** across all figures and statements.

---

## ⚡ Instant Demo Credentials

| Role | Email | Password | Share % |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@lemstechnologies.com` | `admin` | Full Admin |
| **Partner (Apex Capital)** | `investor@apexcapital.com` | `partner` | **12.5%** |
| **Partner (Helios Ventures)** | `partner@heliosventures.com` | `partner` | **8.0%** |
| **Partner (David Adeleke)** | `david@investorlems.com` | `partner` | **5.0%** |

*(You can also click on the demo buttons on the login screen to sign in with one tap).*

---

## 🌐 How to Deploy to Netlify or Vercel (100% Free)

### Option A: Netlify
1. Log in to [Netlify](https://app.netlify.com/).
2. Click **"Add new site"** → **"Import an existing project"** (connect your GitHub repository) OR drag-and-drop this entire folder into Netlify Drop.
3. Build Settings:
   - **Base directory**: Leave blank (root).
   - **Publish directory**: Leave blank or set to `.` (the root folder).
4. Click **Deploy**. Your site will be live at `https://your-site.netlify.app` and your portal will be accessible at:
   ```
   https://your-site.netlify.app/partners
   ```

### Option B: Vercel
1. Log in to [Vercel](https://vercel.com/).
2. Click **"Add New Project"** and import this repository.
3. Root Directory: `./`
4. Click **Deploy**. Your portal will be immediately available at:
   ```
   https://your-site.vercel.app/partners
   ```

---

## 🔒 Optional: Connecting Free Cloud Firebase

To connect a live Firebase cloud backend so data syncs across all devices and browsers:
1. Go to [Firebase Console](https://console.firebase.google.com/) (Sign in with any Google account).
2. Click **"Create a project"** and name it (e.g. `lems-partners`).
3. In the left sidebar:
   - Go to **Build** → **Authentication** → Click **"Get Started"** → Enable **Email/Password**.
   - Go to **Build** → **Firestore Database** → Click **"Create database"** (Start in production or test mode).
4. Go to **Project Settings** (gear icon) → **General** → Under **"Your apps"**, click the Web icon `</>` to register a web app.
5. Copy the `firebaseConfig` object and paste the values into:
   ```
   partners/js/firebase-config.js
   ```
6. The app will automatically detect your keys and switch to live Firebase cloud sync!

---

## 📊 Software Details Dossier & Financial Analytics

- **Software Product Dossier**:
  - Detailed product overview, core architecture, and capability checklists with SVG indicators.
  - Full enterprise market audience profiling and technology infrastructure stack.
  - Complete financial commercial metrics: License fee, units sold, gross sales, R&D cost, net profit, and margin %.
  - Live links to client case studies and portfolio presentations.
  - In-place Admin editing capability for every software parameter.

- **Financial Growth Trajectory**:
  - Interactive Chart.js area chart with spline gradients.
  - Dynamic timeframe filters: `1M` (weekly breakdown), `2M`, `5M`, `1Y` (full 12 months historical), and custom Date Range picker.
  - Segmented asset allocation breakdown deck for Software licensing vs. SaaS run-rate vs. Custom Enterprise engineering.
