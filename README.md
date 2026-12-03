# Motobond Industries — Enterprise Inventory Management System

A full-stack MERN platform engineered for **Motobond Industries**, an automotive and industrial adhesive tape manufacturer and distributor. The system unifies a public corporate portal and technical specification finder with two dedicated operational workspaces: an **Employee Operations Portal** for receiving, slitting/cutting, and tracing stock, and an **Admin Control Portal** for executive analytics, SKU lifecycle management, supplier tracking, and low-stock governance.

The architecture enforces strict **roll-level inventory traceability**. Every physical roll is tracked as an independent asset with a unique identifier and remaining linear metre balance. Stock deductions operate atomically against a specific roll, enforce server-side boundary validation to prevent over-cutting or allocating damaged stock, and record an immutable audit entry in the movement ledger. Aggregate product availability and inventory valuations are computed dynamically from active roll balances.

---

## Live Deployment & Environments

| Environment | Production Endpoint | Local Development |
| :--- | :--- | :--- |
| **Corporate Website** | `https://motobond-ims.vercel.app/` | `http://localhost:5173/` |
| **Employee Portal** | `https://motobond-ims.vercel.app/employee` | `http://localhost:5173/employee` |
| **Admin Portal** | `https://motobond-ims.vercel.app/admin` | `http://localhost:5173/admin` |
| **REST API Base** | `https://motobond-ims.onrender.com/api` | `http://localhost:5000/api` |

*Frontend is deployed on **Vercel** (`client/`) and the REST API is deployed on **Render** (`server/`) backed by **MongoDB Atlas**.*

---

## Technology Stack

* **Backend:** Node.js, Express.js, Mongoose ODM, CORS, Dotenv (`server/`)
* **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide Icons (`client/`)
* **Database:** MongoDB Atlas (replica set cluster)
* **Verification & Tooling:** Node Test Runner (`server/tests/cut.test.js`), ESLint, Vite Bundler
* **Language:** JavaScript (ES Modules) across client and server

---

## Core Modules & Capabilities

### Corporate Portal (`/`)
* **Product & Industry Showcase:** Responsive corporate interface covering eight specialized automotive tape families, target industrial applications, manufacturing capabilities, and technical specifications.
* **Engineering Selection Tools:** Interactive **Tape Spec Finder**, **Substrate Bond Selector**, **Tape Layer Preview**, **Product Quick-View**, and **Quote Basket**.
* **Technical Enquiries:** Captures and validates commercial sample and quotation requests via `POST /api/enquiries`.
* **Search & Indexing:** Configured with semantic metadata, `sitemap.xml`, and `robots.txt`.

### Employee Operations Portal (`/employee`)
* **Live Inventory Directory:** Searchable, category-filtered SKU catalogue displaying real-time available metres, active roll counts, stock health indicators, and direct roll lookup.
* **Stock Receiving:** Onboards incoming rolls from registered vendors, assigning unique roll identifiers, printable roll tags, and `RECEIPT` ledger entries.
* **Precision Tape Cutting:** Selects a target SKU and an `AVAILABLE` roll, provides a visual cut preview, and executes atomic length deductions while blocking over-cuts and damaged stock.
* **Movement Ledger:** Filterable audit log of all inventory transactions by event type, product, roll ID, or keyword, with CSV export support.

### Admin Control Portal (`/admin`)
* **Executive Dashboard:** Real-time KPI summary cards, valuation and metre distribution by tape category, stock movement trends, and quick operational actions.
* **Catalogue Management:** Full CRUD management for tape SKUs with stock totals derived directly from physical roll records.
* **Low-Stock Governance:** Automated threshold monitoring categorizing shortfalls into `LOW` and `CRITICAL` replenishment queues.
* **Supplier Management:** Vendor directory tracking supplier profiles, active status, and historical inbound deliveries.
* **Roll Fleet Audit:** Granular visibility across `AVAILABLE`, `DEPLETED`, and `DAMAGED` rolls with bulk restock workflows.

---

## Domain & Business Rules

1. **Roll-Level Granularity:** Inventory balances are maintained per physical roll rather than as editable SKU-level counters.
2. **Atomic Deduction Guard:** `server/src/utils/atomicCut.js` enforces `0 < cutLength <= remainingLength` on an `AVAILABLE` roll of the matching product, preventing negative balances and concurrent race-condition over-cuts.
3. **Deterministic Roll Lifecycle:** Cutting a roll to `0 m` transitions its status to `DEPLETED`. Rolls marked `DAMAGED` retain their physical measurement for audit reconciliation but are excluded from sellable stock and valuation.
4. **Immutable Audit Trail:** Every receipt, cut, damage report, or stock adjustment writes an append-only `Transaction` document capturing before/after lengths, operator attribution, and timestamps.
5. **Derived Valuation & Threshold Alerts:** Total stock valuation is calculated dynamically across `AVAILABLE` rolls (`remainingLength * ratePerMetre`), triggering `LOW` or `CRITICAL` alerts when active stock falls below configured minimums.

---

## System Architecture

```text
Client Application (React + Vite + Tailwind CSS)
        │  HTTPS / JSON (/api/*)
        ▼
REST API Layer (Express.js — server/src/index.js)
  routes ─► controllers (request validation & response formatting)
        │
        ▼
  domain utilities (atomicCut.js, roll lifecycle & ledger logging)
        │
        ▼
  Mongoose ODM (Product, Roll, Transaction, Enquiry) ──► MongoDB Atlas
```

### Key Backend Modules
* `server/src/index.js` — Express application bootstrap, CORS origin enforcement (`CLIENT_ORIGIN`), route mounting, and production static fallback.
* `server/src/controllers/` — Request handlers for roll operations (`rollController.js`), ledger queries (`transactionController.js`), and customer enquiries (`enquiryController.js`).
* `server/src/utils/atomicCut.js` — Atomic roll balance deduction and status transition logic.
* `server/src/models/` — Mongoose schemas for `Product`, `Roll`, `Transaction`, and `Enquiry`.
* `server/seed.js` — Deterministic database initialization script populating 200+ SKUs, individual rolls, vendors, and transaction history.

---

## Local Setup & Development

### Prerequisites
* **Node.js** 20 LTS or 22 LTS
* **npm** 9+
* **MongoDB** connection URI (MongoDB Atlas or local MongoDB instance)

### 1. Install Dependencies
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Configure Environment Variables
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Set `MONGODB_URI` and `CLIENT_ORIGIN` in `server/.env`, and configure `VITE_API_URL` in `client/.env`.

### 3. Initialize Database & Start Servers
```bash
node server/seed.js
npm run dev
```
* **Frontend Client:** `http://localhost:5173`
* **Backend API:** `http://localhost:5000/api`

---

## Environment Configuration

| File | Variable | Description | Example |
| :--- | :--- | :--- | :--- |
| `server/.env` | `PORT` | HTTP port for the Express server | `5000` |
| `server/.env` | `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<pass>@cluster0.mongodb.net/motobond_ims` |
| `server/.env` | `CLIENT_ORIGIN` | Permitted frontend origin for CORS | `https://motobond-ims.vercel.app` |
| `client/.env` | `VITE_API_URL` | Base URL for backend API requests | `https://motobond-ims.onrender.com` |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express backend and Vite frontend concurrently |
| `npm run build:client` | Compiles the production React bundle into `client/dist` |
| `node server/seed.js` | Populates the database with 200+ tape SKUs, rolls, and ledger records |
| `node --test server/tests/cut.test.js` | Executes unit and validation tests for roll cutting and over-cut prevention |

---

## REST API Reference

| Resource | Endpoints |
| :--- | :--- |
| **Products** | `GET /api/products`, `POST /api/products`, `PATCH /api/products/:id`, `GET /api/products/:id/rolls` |
| **Rolls & Cutting** | `GET /api/rolls`, `POST /api/rolls/receipts`, `POST /api/rolls/cut`, `PATCH /api/rolls/:id/status` |
| **Transactions** | `GET /api/transactions` |
| **Vendors** | `GET /api/vendors`, `POST /api/vendors`, `PATCH /api/vendors/:id` |
| **Enquiries** | `GET /api/enquiries`, `POST /api/enquiries` |

---

## Repository Structure

```text
├── client/                 # React + Vite frontend application
│   ├── public/             # Static assets, _redirects, robots.txt, sitemap.xml
│   └── src/
│       ├── components/     # Corporate landing, employee, admin, and shared UI modules
│       ├── pages/          # Top-level route views (Landing, Employee, Admin, NotFound)
│       ├── services/       # REST API client wrappers
│       └── utils/          # Cut allocation, substrate advisor, yield calculation, CSV export
├── server/                 # Express + Mongoose REST API
│   ├── src/
│   │   ├── constants/      # Domain categories, roll statuses, and system constants
│   │   ├── controllers/    # Route controllers (rolls, transactions, enquiries)
│   │   ├── models/         # Mongoose data models (Product, Roll, Transaction, Enquiry)
│   │   ├── routes/         # API route definitions
│   │   └── utils/          # Atomic cut validation (atomicCut.js)
│   ├── tests/              # Automated cut boundary tests (cut.test.js)
│   └── seed.js             # Database seeding utility
├── vercel.json             # Vercel SPA routing rewrites
└── README.md               # System documentation
```
