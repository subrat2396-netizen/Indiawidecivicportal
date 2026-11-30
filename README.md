# 🇮🇳 Fix My City — India-Wide Civic Problem Solving & Governance Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.x-61dafb.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.x-black.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748.svg)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.x-38b2ac.svg)](https://tailwindcss.com/)
[![Automated Tests](https://img.shields.io/badge/Tests-96%20Passing%20(21%20Suites)-success.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Fix My City** is an intelligent, accessible, production-ready civic-technology and urban governance platform designed for citizens, municipal field technicians, departmental supervisors, and urban local body (ULB) commissioners across India. 

The platform bridges the gap between citizens and urban administrations: empowering citizens to report infrastructure hazards with verified live-camera proof, voice dictation, and AI assistance; propose community improvement and unused government resource reuse ideas; and track municipal resolution workflows backed by automated SLA escalation, cryptographic verification, and public transparency.

---

## 🌟 Key Platform Features

### 1. 🏛️ Complete India-Wide Administrative Hierarchy
- **36 States & Union Territories**: Full coverage across all 28 States and 8 UTs.
- **787 Districts**: Pre-seeded official administrative boundaries from the Ministry of Panchayati Raj (Local Government Directory - LGD).
- **970+ Urban Local Bodies (ULBs)**: Municipal Corporations (*Nagar Nigam*), Municipal Councils (*Nagar Palika Parishad*), and Town Committees.
- **Bi-directional Alternative Name Search**: Supports colloquial, historic, and modern regional spellings (e.g. *Prayagraj / Allahabad*, *Bengaluru / Bangalore*, *Varanasi / Banaras / Kashi*, *Gurugram / Gurgaon*, *Visakhapatnam / Vizag*).

### 2. 🤖 Smart AI Civic Assistant & Intelligence Suite
- **Bilingual AI Citizen Assistant (Chatbot)**: Floating, responsive conversational widget supporting English and हिन्दी. Looks up verified ticket statuses directly from the database by ticket number (e.g. `#BLR-2026-8801`, `#TKT-0042`), answers municipal routing queries, and guides citizens through filing complaints.
- **AI Pre-Submission Complaint Analyzer**: Evaluates raw citizen descriptions in English, Hindi, or Hinglish transliteration to recommend:
  - Municipal Category & Departmental Routing (PWD, Jal Sansthan, Electrical Wing, etc.)
  - Clear, concise Problem Title
  - Severity level (*Critical*, *High*, *Medium*, *Low*) with transparent safety rationale
  - Proactive Missing Information Tips (e.g., landmark, electric pole number, water leak duration)
  - 100% user-editable: citizens can accept, modify, or decline suggestions.
- **Voice-Based Complaint Assistant**: Native Web Speech API integration (`SpeechRecognition`) for hands-free complaint dictation in English and Hindi with zero audio recordings stored on the server.
- **Natural Language Smart Search**: Search complaints using everyday language (e.g. *"Show pending road repairs in Kanpur"*, *"Which department handles water problems?"*).
- **AI Executive Civic Intelligence**:
  - Administrative oversight dashboard with real-time Resolution Rate %, Average Resolution Duration (hours), and SLA Compliance %.
  - **Recurring Civic Hotspots**: Automatic geographic clustering (localities with 2+ complaints in the same category) with proactive engineering recommendations.
  - **Field Worker Workload Balancing**: Real-time capacity monitoring flagging overburdened technicians vs available personnel.
  - **One-Click Sanitized CSV Export**: Complete audit export with zero citizen private PII (no phone, email, or unmasked names).

### 3. 📷 Live Camera Evidence & Anti-Fraud Verification
- **Live Device Camera Verification**: Distinguishes authentic live ground captures from gallery uploads using tamper-evident metadata.
- **Cryptographic SHA-256 Fingerprinting**: Generates cryptographic hash seals for all photographic evidence.
- **Dynamic 15-Minute Challenge Protocol**: Workers on site receive randomized visual verification challenges (e.g. specific finger gestures or municipal challenge tokens) during before/after repair capture.
- **Citizen "Still Not Resolved" Dispute Mechanism**: Citizens can dispute unverified or substandard repairs, initiating formal officer investigation queues.

### 4. 🏢 Hierarchical Worker Management & Automatic SLA Escalation
- **8-Level Administrative Designation Hierarchy**:
  ```
  Helper / Field Worker (Level 1) 
    └── Senior Field Technician (Level 2) 
         └── Ward Supervisor (Level 3) 
              └── Junior Engineer / JE (Level 4) 
                   └── Assistant Engineer / AE (Level 5) 
                        └── Executive Engineer / EE (Level 6) 
                             └── Additional Commissioner (Level 7) 
                                  └── Municipal Commissioner (Level 8)
  ```
- **Intelligent Multi-Factor Worker Matching**: Ranks field personnel based on trade qualification, geographic proximity (ward/locality), active workload, and citizen satisfaction ratings.
- **Automated SLA Countdown & Priority Rules**:
  - **Critical (P1)**: 4 to 6 hours resolution window with immediate senior engineer alerts.
  - **High (P2)**: 24 hours resolution window.
  - **Medium (P3)**: 48 hours resolution window.
  - **Low (P4)**: 72 hours resolution window.
- **Extension & SLA Pause Requests**: Workers can request field extensions for delays (monsoon conditions, spare part procurement), subject to supervisor sign-off.
- **Automatic SLA Escalation**: Breached tickets automatically escalate up the organizational hierarchy with immutable audit logs.

### 5. 💡 Community Ideas & Government Resource Reuse Platform
- **Civic Improvement Suggestions**: Citizens propose local development initiatives (pedestrian crossings, solar street lighting, waste segregation).
- **Government Resource Reuse Proposals**: Identifies unused or abandoned public assets (vacant municipal land, defunct dispensaries, idle machinery) for community repurposing.
- **Community Upvoting & Discussion**: Citizens upvote and discuss feasibility with on-ground technical insights from municipal workers.
- **Official Administrative Vetting**: Authorized officers verify asset title ownership, assess feasibility, assign project leads, and allocate municipal budget.
- **Complaint-to-Project Linking**: Connects recurring grievance tickets to comprehensive civic improvement proposals.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite | High-performance SPA with client routing |
| **Language** | TypeScript 5.x | Strict end-to-end type safety |
| **Styling & UI** | Tailwind CSS + Lucide React | Modern responsive design with Dark/Light mode |
| **Mapping & GIS** | Leaflet + OpenStreetMap | Interactive spatial location pickers & hotspot heatmaps |
| **Speech & AI** | Web Speech API + Heuristic NLP | Real-time bilingual speech-to-text & deterministic AI |
| **Backend Framework** | Node.js + Express | Modular RESTful API with structured controllers |
| **ORM & Database** | Prisma v6 + SQLite / PostgreSQL | Relational database schema with migrations & seeders |
| **Authentication** | JWT + bcrypt | Role-based access control (Citizen, Worker, Officer, Admin) |
| **Security & Auditing** | Cryptographic SHA-256 + CORS | Tamper-evident evidence verification & immutable audit trails |
| **Testing** | Node.js Test Runner + Supertest | 96 automated integration and unit tests across 21 suites |

---

## 📁 Repository Structure

```
fix-my-city/
├── .env.example                 # Root environment template for frontend
├── .gitignore                   # Comprehensive Git ignore rules (node_modules, dist, secrets)
├── docker-compose.yml           # Production Docker multi-container configuration
├── index.html                   # HTML entry point with responsive viewport metadata
├── package.json                 # Frontend dependencies and build scripts
├── postcss.config.js            # PostCSS plugin configuration
├── tailwind.config.js           # Civic design system tokens and color palette
├── tsconfig.json                # Frontend TypeScript compiler configuration
├── vite.config.ts               # Vite bundler, path aliases, and build chunking
│
├── src/                         # Frontend Application Source Code
│   ├── assets/                  # Static assets and branding
│   ├── components/              # Modular UI components
│   │   ├── ai/                  # AI Citizen Chatbot widget & voice assistant
│   │   ├── camera/              # Live camera capture & SHA-256 verification modal
│   │   ├── common/              # Buttons, modals, badges, protected routes, alerts
│   │   ├── layout/              # Navbar, footer, app shell, city selector modal
│   │   ├── map/                 # Leaflet location picker & city boundaries map
│   │   └── report/              # Duplicate check modal, rating modal, problem cards
│   ├── context/                 # React Contexts (Auth, City, Theme, Language)
│   ├── pages/                   # Application views
│   │   ├── CitizenDashboard.tsx # Citizen dashboard & complaint status tracking
│   │   ├── ExplorePage.tsx      # Public complaint map, filters, and smart search
│   │   ├── ReportProblemPage.tsx# Complaint reporting wizard with AI & live camera
│   │   ├── IdeasFeedPage.tsx    # Community ideas & government resource reuse feed
│   │   ├── WorkerDashboard.tsx  # Field worker tasks, challenges, and proof upload
│   │   ├── SupervisorDashboard.tsx # Supervisor team oversight & SLA management
│   │   ├── AdminDashboard.tsx   # Executive civic intelligence, hotspots, & CSV export
│   │   └── AdminHierarchyPage.tsx # Department hierarchy & SLA rule configuration
│   ├── services/                # API client services (AI, reports, auth, ideas, etc.)
│   ├── types/                   # TypeScript interface definitions
│   └── utils/                   # Formatting, distance calculations, cryptographic hashing
│
└── server/                      # Backend API Server Source Code
    ├── .env.example             # Server environment template with security placeholders
    ├── Dockerfile               # Production container image definition
    ├── package.json             # Backend dependencies and test scripts
    ├── tsconfig.json            # Server TypeScript configuration
    ├── prisma/                  # Database Schema & Seed Data
    │   ├── schema.prisma        # Complete relational schema (Problems, Users, SLAs, Ideas)
    │   ├── dev.db               # Pre-populated SQLite database with real test data
    │   ├── seed.ts              # Seeder for 36 States/UTs, 787 districts, and departments
    │   └── data/                # Administrative location regional datasets
    ├── src/                     # Backend Source Code
    │   ├── app.ts               # Express application initialization & middleware
    │   ├── server.ts            # HTTP server startup & port listener
    │   ├── config/              # Prisma client & environment validation
    │   ├── controllers/         # Request handlers (AI, problems, ideas, hierarchy, etc.)
    │   ├── middleware/          # JWT authentication, role guards, boundary verification
    │   ├── routes/              # Express route declarations mounted at /api/v1
    │   ├── services/            # Core business logic (AI chatbot, search, escalation, SLA)
    │   └── utils/               # Cryptography, geo-distance, response helpers
    ├── tests/                   # Automated Test Suites (96 tests across 21 suites)
    │   ├── api.test.ts          # Core API and municipal boundary checks
    │   ├── smart_ai_features.test.ts # AI Chatbot, complaint analyzer, smart search tests
    │   ├── hierarchy_escalation.test.ts # Department hierarchy & SLA escalation tests
    │   ├── community_ideas.test.ts # Ideas and government resource reuse tests
    │   ├── verification.test.ts # Live camera & SHA-256 evidence challenge tests
    │   └── six_enhancements.test.ts # Worker ranking, clustering, & analytics tests
    └── uploads/                 # Storage directory for verified evidence uploads
```

---

## 🚀 Getting Started & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/fix-my-city.git
cd fix-my-city
```

---

### Step 2: Configure Environment Variables

1. **Frontend Environment Setup**:
   ```bash
   # In the root folder
   cp .env.example .env
   ```
   *The default configuration connects to the local backend at `http://localhost:5000/api/v1`.*

2. **Backend Environment Setup**:
   ```bash
   cd server
   cp .env.example .env
   ```
   *Configure your `JWT_SECRET` or leave defaults for local development.*

---

### Step 3: Backend Setup & Database Initialization

```bash
cd server

# 1. Install dependencies
npm install

# 2. Generate Prisma Client
npx prisma generate

# 3. Apply database schema (SQLite dev.db)
npx prisma db push

# 4. (Optional) Run seed script to refresh all 36 States/UTs, 787 Districts, and departments
npx tsx prisma/seed.ts

# 5. Start the backend development server
npm run dev
```
*The backend API will start on **`http://localhost:5000`**.*

---

### Step 4: Frontend Setup & Launch

Open a new terminal window in the project root:

```bash
# In the project root folder
npm install

# Start Vite development server
npm run dev
```
*The frontend portal will launch on **`http://localhost:5173`**.*

---

## 🧪 Running Automated Tests

The platform includes a comprehensive automated test suite testing REST endpoints, role-based access control, cryptographic verification, hierarchical worker management, AI chatbot heuristics, and spatial boundary guards.

```bash
cd server
npm test
```

### Test Suite Execution Summary:
- **Total Tests**: **96 passing**
- **Test Suites**: **21 suites**
- **Failures**: **0**
- **Duration**: ~2.8 seconds

---

## 📦 Production Build

To verify TypeScript type-checking and create optimized production bundles:

```bash
# In the project root folder
npm run build
```
Build output is generated in `dist/` with chunk splitting for Leaflet maps, React runtime, and Lucide icons.

---

## 🔐 Security & Privacy Policy

- **No Plaintext Passwords**: Passwords hashed with `bcrypt` (12 salt rounds).
- **Zero Citizen PII in Public APIs**: Citizen names are masked (e.g. `M**** C****`) in all public views, APIs, and CSV exports.
- **Cryptographic Evidence Seals**: SHA-256 hashes generated at the point of camera capture and stored in the database to prevent image tampering or synthetic AI generation.
- **Geographic Boundary Enforcement**: All complaint submissions are strictly validated against official municipal coordinates and bounded within the active municipal city.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
