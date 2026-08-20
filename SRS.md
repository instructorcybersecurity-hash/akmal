# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## Project Name: Happenings Co. Enterprise ERP Suite
**Version:** 1.0.0-PRO  
**Author:** Principal Enterprise Systems Architect  
**Locale/Currency:** Pakistan (PKR / Rs. / Regional FBR Compliant)  
**Target Platform:** Cloud Run Containerised Deployment  

---

## 1. Executive Summary & Pitch Blueprint

Happenings Co. is a premium, international-caliber event production and design firm operating in Pakistan. To compete at a global scale, event coordination demands pristine synchronization across CRM pipelines, active client portfolios, massive warehousing and logistics, staff roster scheduling, external vendor contracting, and rigorous financial ledger accountability.

The **Happenings Co. Enterprise ERP Suite** is a full-stack, state-of-the-art solution that digitizes, manages, and automates every facet of event logistics. Grounded on an elegant, light cream-and-gold visual identity inspired by high-end hospitality, this system replaces fragmented spreadsheets with a real-time operational engine.

---

## 2. Default Administrative Access & Passwords

The ERP enforces high-grade Role-Based Access Control (RBAC). Below are the default seed accounts provisioned in the system for testing, pitching, and operations.

| Name | Primary Email | Default Password | Enterprise Role | Core Access Boundaries |
| :--- | :--- | :--- | :--- | :--- |
| **Sarah Jenkins** | `sarah@happenings.co` | `password123` | **SUPER_ADMIN** | Complete control. Bypass all RBAC gates. Adjust system configurations, delete items, and assign personnel. |
| **David Miller** | `david@happenings.co` | `password123` | **EVENT_MANAGER** | Operational management. Manage CRM, write sales bookings, compile event timelines, handle vendor supplier sheets. |
| **Elena Rostova** | `elena@happenings.co` | `password123` | **ACCOUNTANT** | Complete financial clearance. Write and read the general ledger, approve PO payouts, compute profit margins, handle FBR tax withholding sheets. |
| **Marcus Chen** | `marcus@happenings.co` | `password123` | **INVENTORY_MANAGER** | Warehouse custody. Control inventory quantities, register acquisitions, write damage reports. Restricted from CRM or financial ledgers. |
| **Jessica Alba** | `jessica@gmail.com` | `password123` | **CLIENT** | External Portal access. View booking status, accept/reject quotations, view operational event timelines, and inspect receipt schedules. |

---

## 3. High-Fidelity Functional Modules

### 3.1. CRM Pipeline Directory
- **Lead Intake**: Captures inquiries from multiple channels (Website, Referrals, Social Media).
- **Pipeline Progression**: Visual card states spanning `NEW`, `CONTACTED`, `NEGOTIATING`, `WON`, and `LOST`.
- **Direct Sales Promotion**: Integrated "Promote to Booking" mechanism that auto-provisions a new event client contract, generates a draft booking, and flags the lead status as `WON`.

### 3.2. Project Sales & Bookings
- **Booking Ledger**: Tracks event name, venue location, expected guest count, client ID link, and event date.
- **Dynamic Project Stages**: Flows logically through `INQUIRY` → `QUOTATION_SENT` → `CONFIRMED` → `COMPLETED`.
- **Custom Quotation Builder**: Allows planners to draft multi-item cost breakdowns (chairs, light fixtures, sound systems), calculate tax structures, apply client loyalty discounts, and dispatch formal quotes.

### 3.3. Live Event Operations (Gantt Timelines & Checklists)
- **Hourly Execution Timeline**: A granular, chronological operational Gantt sheet mapping tasks (e.g., "Vendor load-in", "Sound check") to specific time slots and staff IDs.
- **Real-Time Checklist Control**: Operations team checking off tasks (e.g., "Set up 150 gold chairs") directly updates the operations database.
- **Visual Staging Refs**: Uploading, saving, and rendering structural design reference images.

### 3.4. Warehouse Inventory Ledger
- **Asset Allocation Tracking**: Automatic calculation of quantities: *Total Stock* vs. *Available* vs. *Reserved* vs. *Damaged*.
- **Low-Stock Detection Alerts**: Automatically flags and generates warnings when available warehouse inventory drops below a 25% safety buffer.
- **Financial Resource Evaluation**: Captures purchase costs vs. client rental yields to compute asset ROI.

### 3.5. Certified Supplier (Vendor) Network
- **Sourced Partners**: Central database of floral designers, caterers, stage fabricators, and heavy generator rentals.
- **Purchase Order (PO) Tracker**: Tracks outsourced expenses, itemizing payouts and linking them directly back to active event budgets.

### 3.6. Financial Ledger & FBR Taxation
- **Dual-Post Accountability**: Records incoming client payments (Revenue) and outgoing vendor cost-outs (Expenses).
- **Regional Compliance Engine**: Computes Pakistan's Provincial Sales Tax on services (e.g., 13% for SRB/PRA) and withholding taxes to maintain strict FBR readiness.
- **Receivables Forecaster**: Calculates the outstanding 60% balances due upon project confirmation.

### 3.7. AI Ground-Operations Planner Hub
- **Rule-Based Algorithmic Planner**: Allows planners to select an event theme (Baraat, Walima, Mehendi, Corporate Tech, Social Gala), input guest metrics, and calculate:
  - Balanced item-level budget splits.
  - Automatically allocated inventory asset counts.
  - Customized ground checklists.
  - A copyable, professional pitch email tailored for the client.

---

## 4. Technical Architecture Specifications

- **Frontend Core:** React 18+ with Vite compilation engine, fully typed with TypeScript.
- **Styles & Layout:** Tailwind CSS using custom-defined variables inside a unified `@theme`. Responsive breakpoints optimized for both high-resolution office dashboards and tablet-based site managers.
- **Backend Framework:** Express.js (Node.js) server.
- **Database Storage:** JSON-backed persistent flat-file store (`/data/db.json`) in development, utilizing robust atomic transactional read/write helper blocks. Ready for seamless adaptation to relational databases via SQL.
- **State Updates:** Immediate API-proxy writing to guarantee persistent synchronization across different sessions.

---

## 5. Security & High-Grade Design Principles

### 5.1. Secure Authentication Pattern
1. Client-side state binds to user session tokens.
2. API endpoints are gated by user email/role verification.
3. Administrative routes check current user's role before processing database mutations.

### 5.2. Visual Aesthetic and Branding Requirements
1. **Cream & Gold Hospitality Theme:** Leverages warm off-whites, alabaster backgrounds (`#FAF8F5`), and rich golden-yellow accents (`#DF9B28`) to mirror global luxury hospitality branding.
2. **High-Contrast Typography:** Space Grotesk display fonts paired with Georgia/Playfair serif headings and Inter body fonts for unparalleled readability.
3. **No Tech Clutter:** Eliminates simulated terminal logs, port numbers, or network latency indicators, presenting a clean, executive interface.
