# 🇮🇳 Fix My City — India-Wide Civic Problem Reporting & Resolution Platform

**Fix My City** is a production-ready, accessible, nationwide civic-technology platform built for citizens, authorized field personnel, and municipal ward officers across India. The platform empowers citizens to report public infrastructure issues (potholes, garbage blackspots, broken streetlights, sewage leaks, pipeline bursts), track timestamped resolution workflows with photographic before/after proof, view open civic analytics, and receive official municipal announcements.

---

## 🏛️ 1. Complete India-Wide Location Coverage

The platform implements a strict administrative hierarchy across the entire Republic of India:
```
Country (India)
 └── State / Union Territory (36 Entities: 28 States + 8 UTs)
      └── District (787 Districts)
           └── City / Town / Urban Local Body (970+ ULBs)
                └── Locality / Area
                     └── Ward
```

### Coverage Statistics
- **Total States**: 28 States
- **Total Union Territories**: 8 Union Territories
- **Total Administrative Districts**: 787 verified districts
- **Total Urban Local Bodies**: 970+ Municipal Corporations (Nagar Nigam), Municipal Councils (Nagar Palika Parishad), Nagar Panchayats, Cantonment Boards, and Town Committees
- **Uttar Pradesh Coverage Preserved**: All 75 Districts and 244+ ULBs seamlessly merged into the nationwide dataset without duplication.
- **Alternate Names & Spellings Supported**: Full bi-directional search support for historical, colloquial, and official alternative spellings (e.g. *Prayagraj / Allahabad*, *Bengaluru / Bangalore*, *Mumbai / Bombay*, *Kolkata / Calcutta*, *Chennai / Madras*, *Gurugram / Gurgaon*, *Patna / Pataliputra*, *Varanasi / Banaras / Kashi*, *Vadodara / Baroda*, *Visakhapatnam / Vizag*, *Puducherry / Pondicherry*).

### Official Administrative Sources
- **Local Government Directory (LGD)**, Ministry of Panchayati Raj, Government of India ([lgd.gov.in](https://lgd.gov.in))
- **Census of India Administrative Atlas**, Office of the Registrar General & Census Commissioner, India
- **Ministry of Housing and Urban Affairs (MoHUA)**, Government of India
- **Directorate of Urban Local Bodies**, Government of Uttar Pradesh ([urbandevelopment.up.nic.in](https://urbandevelopment.up.nic.in))
- **Dataset Version**: 2026.11 (November 2026 Administrative Baseline)

### Known Gaps & Limitations
- **Ward-Level Granularity**: Official ward numbers, councilor metadata, and zonal boundaries are verified and loaded for major metropolitan corporations (such as Lucknow, Bengaluru, Delhi, Mumbai, Kolkata, Patna, Bhubaneswar, Guwahati). For smaller municipalities, the system gracefully presents verified City/Town and Locality boundaries without fabricating fictional wards.
- **Future Data Extensibility**: Location data is compiled via `server/prisma/compile_locations.ts` into `server/prisma/india_locations_data.json`. To import future delimitation updates or new districts, place updated regional descriptors in `server/prisma/data/` and re-run `npx tsx prisma/compile_locations.ts && npx tsx prisma/seed.ts` without touching frontend code.

---

## 🧹 2. Zero Demo / Mock Data Policy

All demo, mock, sample, fake, and placeholder content has been removed from the platform:
- **No Demo Users**: All seed user accounts (`aarav.sharma@example.com`, `ramesh.gowda@...`, `priya.rao@...`, etc.) have been completely purged from the database and seed scripts.
- **No Fake Problems / Reports**: Prototype tickets (`rep-blr-001`, etc.) have been purged.
- **No Simulated News / Notifications**: Placeholder news items and activity feeds have been cleared.
- **No Demo Role Switcher**: UI demo persona switchers and quick-login shortcuts have been removed.
- **Isolated Automated Test Fixtures**: Backend tests in `server/tests/` construct transient test users and problems dynamically inside `before()` hooks and wipe them clean in `after()` hooks, ensuring automated test suites never pollute the development or production database.
- **Graceful Empty States**: When an area or newly onboarded municipality has zero complaints or news items, the UI displays informative empty states (e.g. *"No reported issues in this area yet. Be the first to report a problem!"*) instead of mock fallbacks or broken layouts.

---

## 🚀 3. Technology Stack

### Frontend
- **Framework**: React 18 with Vite and TypeScript
- **Styling**: Tailwind CSS with dark/light civic color palette
- **Routing**: React Router DOM (v6) with Role-Based Route Guards
- **Icons**: Lucide React
- **Maps**: Leaflet with OpenStreetMap tiles and custom SVG pins

### Backend & Database
- **Runtime**: Node.js with Express & TypeScript (`tsx watch`)
- **Database**: SQLite (local development) / PostgreSQL (production) via Prisma ORM v6
- **Authentication**: JWT with bcrypt password hashing and 10-digit mobile / email support
- **Spatial Validation**: Bounding-box and Haversine distance limit enforcement
- **OpenAPI / Swagger**: Interactive API documentation at `/api/docs`

---

## 🛠️ 4. Quickstart & Local Execution

### 1. Backend Server Setup
```bash
cd server
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts    # Seeds all 36 States/UTs, 787 Districts, and 970 ULBs
npm run dev               # Runs Express backend on http://localhost:5000
```

### 2. Frontend Application Setup
```bash
# In project root
npm install
npm run dev               # Runs Vite dev server on http://localhost:5173
```

### 3. Running Automated Tests
```bash
cd server
npm test                  # Executes all 28 automated integration tests
```

### 4. Production Build Verification
```bash
# In project root
npm run build             # Verifies TypeScript type-checking and builds production assets
```
