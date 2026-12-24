# TrackHire — Job Application & Interview Pipeline Tracker

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application that helps job seekers organize applications, manage multi-round interviews, track recruiter follow-ups, and analyze hiring funnel performance from a single workspace.

---

## Problem Statement

Active job seekers typically juggle dozens of applications across LinkedIn, referrals, company career portals, and job boards using fragmented spreadsheets or notes. As applications grow, it becomes difficult to:

- Track which stage each application is in (`Wishlist → Applied → Screening → Interview → Offer / Rejected`)
- Remember upcoming interview rounds, meeting links, and overdue recruiter follow-ups
- Compare which job sources or resume versions actually generate interview responses
- Maintain an audit trail of when and how each application progressed

**TrackHire** solves this by providing a structured pipeline tracker backed by MongoDB aggregations, strict schema validation, and a responsive React dashboard.

---

## Key Features & User Workflows

- **JWT Authentication & Workspace Isolation**
  - User registration, login, and profile settings (`targetRole`, `weeklyGoal`) with `bcryptjs` password hashing and stateless JWT Bearer authentication.
  - Strict per-user data isolation enforced on every query and mutation.
- **Dual Pipeline Views (Drag-and-Drop Kanban Board + Filterable Table)**
  - Switch seamlessly between a visual **Pipeline Board** (with drag-and-drop stage transitions and optimistic UI updates) and a dense **Table View**.
  - Instant search across company, role, location, tags, resume version, and notes.
  - Multi-filter by stage, priority, source, and dynamic sorting (`updatedAt`, `appliedDate`, `followUpDate`, `salaryMax`, `company`).
  - One-click **CSV Export** of tracked applications.
- **Command Palette (`Ctrl+K` / `⌘K`) & Account Settings**
  - Global keyboard command palette to jump between views, create an application, or open any company's detail drawer.
  - Dedicated **Settings** page (`/settings`) to update profile, target role, weekly goal, and export workspace data.
- **Application Detail Drawer & Audit Timeline**
  - Slide-over detail drawer showing compensation range, recruiter contact, resume version, job link, tags, and prep notes.
  - Automatic **Pipeline History** (`statusHistory`) recorded whenever an application changes stages.
- **Interview Round Management**
  - Schedule multiple interview rounds per application (round name, date/time, duration, interviewer, meeting link, outcome, notes).
  - Automatically promotes early-stage (`wishlist`, `applied`, `screening`) applications to `interview` when a round is scheduled.
  - Dedicated **Interviews** schedule view powered by MongoDB `$unwind` aggregation, separated into upcoming and past/completed rounds.
- **Analytics Dashboard (MongoDB `$facet` Aggregation)**
  - Real-time KPI cards: Total Applications, Active Pipeline, Recruiter Response Rate, Upcoming Interviews, and Offers Received.
  - Weekly application goal progress bar (`appliedThisWeek / weeklyGoal`) with an inline **Edit Goal & Target Role** form (`PATCH /api/auth/me`).
  - Interactive **Pipeline Stage Breakdown** bar chart, **Weekly Application Velocity** area chart (Recharts), and **Channel & Source Effectiveness** response-rate tracker.
  - Actionable **Follow-up Reminders** widget flagging overdue vs. due-soon follow-ups.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, React Router v6, Axios, Recharts, Lucide Icons, Custom CSS Design System |
| **Backend** | Node.js, Express.js, Mongoose ODM, Zod (request validation), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB (indexed schemas + Aggregation Pipelines) |
| **Security & Ops** | Helmet, CORS, Express Rate Limit, Morgan, Centralized Error Handling |
| **Testing** | Jest, Supertest, MongoDB Memory Server (fallback for isolated test runs) |

---

## Application Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite Frontend (:5173)"]
    UI["Pages: Dashboard, Applications, Interviews, Auth"]
    CTX["AuthContext + ProtectedRoute"]
    API["Axios Client (JWT Interceptor)"]
  end

  subgraph Server["Node.js + Express API (:5000)"]
    MW["Helmet / CORS / Rate Limit / Auth / Zod Validate"]
    RT["Routes: /auth, /applications, /analytics"]
    CT["Controllers (asyncHandler)"]
    SV["Services: Auth, Application, Analytics ($facet)"]
    EH["Centralized Error Handler (AppError)"]
  end

  subgraph DB["MongoDB"]
    U["users collection"]
    A["applications collection (embedded interviews & statusHistory)"]
  end

  UI --> CTX --> API --> MW --> RT --> CT --> SV --> DB
  CT -. errors .-> EH
```

### Project Structure

```text
Job-Application-Interview-Pipeline-Tracker/
├── .editorconfig                    # Consistent formatting rules
├── .gitignore
├── package.json                     # Root scripts (install:all, dev:*, test, build, seed)
├── README.md
│
├── client/                          # React + Vite frontend
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js               # Dev server & /api proxy config
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  # Route definitions
│       ├── index.css
│       ├── api/                     # Axios client + domain API modules
│       │   ├── client.js
│       │   ├── auth.api.js
│       │   ├── applications.api.js
│       │   └── analytics.api.js
│       ├── components/              # Grouped by concern
│       │   ├── applications/        # KanbanBoard, Table, Modal, Drawer
│       │   ├── common/              # Badges, BrandMark, CompanyMonogram, EmptyState, Skeleton, StatCard, Toast
│       │   ├── dashboard/           # AnalyticsCharts (Stage, Velocity, Source)
│       │   └── layout/              # Layout shell, AuthShell, CommandPalette, ProtectedRoute
│       ├── constants/               # Stage, priority, source metadata
│       ├── context/                 # AuthContext (JWT session state)
│       ├── hooks/                   # Reusable hooks (useToast)
│       ├── pages/                   # Login, Register, Dashboard, Applications, Interviews, Settings
│       └── utils/                   # Date/salary formatters & CSV export
│
└── server/                          # Node.js + Express + MongoDB backend
    ├── .env.example
    ├── jest.config.js               # Jest runner & coverage configuration
    ├── package.json
    ├── scripts/
    │   └── seed.js                  # Standalone database seed CLI script
    ├── tests/                       # Integration test suites (outside src/)
    │   ├── setup.js
    │   ├── auth.test.js
    │   ├── application.test.js
    │   └── analytics.test.js
    └── src/
        ├── app.js                   # Express app setup & middleware wiring
        ├── server.js                # Entry point & graceful shutdown
        ├── config/                  # env.js & db.js
        ├── controllers/             # *.controller.js (thin HTTP handlers)
        ├── middleware/              # auth, validate, error (*.middleware.js)
        ├── models/                  # user.model.js & application.model.js
        ├── routes/                  # *.routes.js + index.js
        ├── services/                # *.service.js (business logic & aggregations)
        ├── utils/                   # AppError.js & asyncHandler.js
        └── validators/              # *.validator.js (Zod schemas)
```

---

## REST API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check endpoint |
| `POST` | `/api/auth/register` | Public | Create user account and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Bearer | Fetch authenticated user profile |
| `PATCH` | `/api/auth/me` | Bearer | Update `name`, `targetRole`, or `weeklyGoal` |
| `GET` | `/api/applications` | Bearer | List applications with search, filters, sort & pagination |
| `POST` | `/api/applications` | Bearer | Create job application (initializes `statusHistory`) |
| `GET` | `/api/applications/:id` | Bearer | Fetch single application by ID |
| `PUT` | `/api/applications/:id` | Bearer | Update application fields & append stage change if modified |
| `PATCH` | `/api/applications/:id/status` | Bearer | Quick stage move with audit note |
| `DELETE` | `/api/applications/:id` | Bearer | Delete application |
| `POST` | `/api/applications/:id/interviews` | Bearer | Schedule interview round (auto-promotes early stages) |
| `PATCH` | `/api/applications/:id/interviews/:interviewId` | Bearer | Update interview round outcome or notes |
| `DELETE` | `/api/applications/:id/interviews/:interviewId` | Bearer | Remove an interview round |
| `GET` | `/api/applications/interviews/all` | Bearer | List all user interviews across applications via `$unwind` |
| `GET` | `/api/analytics/overview` | Bearer | Aggregated funnel metrics, source stats, interviews & follow-ups |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on v22.19.0)
- **npm** v9+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection string *(alternatively, set `USE_MEMORY_DB=true` in `server/.env` to run with an embedded in-memory database)*

### 1. Clone the repository
```bash
git clone https://github.com/Raju-CS8/Job-Application-Interview-Pipeline-Tracker.git
cd Job-Application-Interview-Pipeline-Tracker
```

### 2. Install dependencies
```bash
npm run install:all
```
*(Or manually run `npm install` inside both `server/` and `client/`.)*

### 3. Configure environment variables
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/trackhire
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
USE_MEMORY_DB=false
```

### 4. Seed sample demo data (optional, recommended)
```bash
npm run seed
```
This creates a demo workspace with 10 realistic job applications, interview rounds, and follow-up dates:
- **Email:** `demo@trackhire.dev`
- **Password:** `Password123`

---

## Running the Application

Open two terminal windows from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser. On the Login screen, click **Fill Demo Credentials** or create a new account.

---

## Testing & Verification

### Automated Backend Integration Suite
Run the full Jest + Supertest test suite (with optional coverage report):
```bash
npm test
# Or with coverage report:
npm run test:coverage
```

The suite covers **3 test files / 13 integration tests**:
1. **`auth.test.js`** — Registration, duplicate email `409`, Zod validation `400` field details, login & invalid password `401`, protected `/api/auth/me` & profile updates.
2. **`application.test.js`** — Creation with initial `statusHistory`, cross-field salary validation (`salaryMax >= salaryMin`) on both create and partial update, invalid URL validation, search/filter/pagination, status transition audit logs, interview CRUD with auto-promotion to `interview`, missing interview round `404`, malformed ObjectId `400`, and strict cross-user isolation (`404`).
3. **`analytics.test.js`** — Single-pass MongoDB `$facet` aggregation verifying stage breakdown, response rate calculation, source effectiveness, chronological upcoming interviews, overdue follow-up detection, zero-application empty-state safety, `/api/health`, and unknown route `404` responses.

**Verified Coverage Summary (`npm --prefix server run test:coverage`):**

| Layer | Statements | Functions | Lines |
| --- | --- | --- | --- |
| **Overall (`server/src`)** | **92.71%** | **95.38%** | **94.17%** |
| Routes | 100% | 100% | 100% |
| Controllers | 98.11% | 100% | 98.11% |
| Models | 97.05% | 100% | 97.05% |
| Services | 94.48% | 100% | 97.03% |
| Validators | 90.19% | 84.61% | 93.47% |

### Live End-to-End & Frontend Build Verification
```bash
npm run build
```
- Verified clean production bundle via Vite (`vite build`).
- Verified live full-stack flow through the Vite proxy (`:5173/api/*` → Express `:5000` → MongoDB): login → create application → move stage → schedule interview (confirming automatic promotion to `interview` and 3-step `statusHistory`) → aggregated interviews list → delete cleanup.

### Known Limitations
- **Token storage:** JWT is currently stored in `localStorage` for simplicity in a standalone SPA; a production deployment should use `HttpOnly`, `SameSite=Strict` cookies with refresh token rotation.
- **Board stage movement:** Moving cards between stages uses an accessible inline stage selector rather than pointer drag-and-drop, ensuring reliable keyboard and mobile usability.
- **Notifications:** Follow-up reminders and upcoming interviews are surfaced inside the dashboard UI; automated email/calendar push notifications are not yet integrated.
- **File uploads:** Resume versions are tracked as version labels (e.g., `v2.4-fullstack`) rather than storing binary PDF uploads in object storage.

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used as an engineering assistant across design, implementation, refactoring, and testing. Below are 4 concrete development activities and what was independently verified:

### 1. Designing the Mongoose Application Schema & Zod Cross-Field Validation
- **How Code0 helped:** Assisted in structuring the embedded `interviewRoundSchema` and `statusHistorySchema` subdocuments inside `server/src/models/application.model.js`, and drafting matching Zod schemas in `server/src/validators/application.validator.js`.
- **What I independently verified:** Verified that partial updates (`PUT /api/applications/:id`) could still violate `salaryMax >= salaryMin` when only one bound is supplied in the request body. Added a merged-value check inside `application.service.js` and tested it via Supertest.
- **Outcome:** Consistent validation across both creation and partial updates, returning structured `400` field-level error arrays.

### 2. Building the Single-Pass MongoDB `$facet` Analytics Aggregation
- **How Code0 helped:** Helped draft the `$facet` pipeline in `server/src/services/analytics.service.js` to compute stage counts, source effectiveness, weekly activity, upcoming interviews, and overdue follow-ups in one database round-trip.
- **What I independently verified:** Checked edge cases when a user has zero applications (preventing division-by-zero in `responseRate` and `offerRate`) and confirmed `wishlist` items are excluded from the denominator of submitted response rates.
- **Outcome:** Fast, accurate dashboard metrics verified by `server/tests/analytics.test.js`.

### 3. Structuring Modular React State Between Board, Table, and Detail Drawer
- **How Code0 helped:** Assisted in decomposing the Applications workspace into reusable components (`KanbanBoard`, `ApplicationTable`, `ApplicationModal`, `ApplicationDrawer`) under `client/src/components/applications/` backed by modular API helpers in `client/src/api/`.
- **What I independently verified:** Verified that updating an application's stage or scheduling an interview inside `ApplicationDrawer` immediately synchronizes both the underlying list state and the open drawer state without stale UI data.
- **Outcome:** Responsive, predictable state updates across board/table views and drawer mutations.

### 4. Writing Integration Tests for User Isolation & Interview Auto-Promotion
- **How Code0 helped:** Generated test scaffolding for Jest + Supertest in `server/tests/` covering auth, CRUD, and analytics endpoints.
- **What I independently verified:** Added dedicated negative test cases ensuring User B cannot read or delete User A's applications (`404`), malformed MongoDB ObjectIds return `400` instead of `500`, and scheduling an interview on an `applied` role automatically promotes it to `interview` while logging a `statusHistory` entry.
- **Outcome:** All 10 integration tests pass reliably against both local MongoDB and the in-memory MongoDB fallback.

---

## Demonstration & Screenshots

> **Tip for reviewers:** Run `npm run seed`, start both servers, and sign in with `demo@trackhire.dev` / `Password123` to explore a pre-populated pipeline with analytics charts, interview rounds, and overdue follow-up alerts.

Key application views included in the live app:
1. **Login / Register Workspace** — Clean auth flow with one-click demo credentials.
2. **Analytics Dashboard** — KPI cards, weekly goal progress bar, Recharts stage breakdown, source effectiveness bars, upcoming interviews, and follow-up alerts.
3. **Applications Pipeline (Board & Table)** — 5-stage visual Kanban board + filterable/sortable table view + Add/Edit modal.
4. **Application Detail Drawer** — Full role metadata, interactive interview round scheduler, outcome switcher, and chronological stage audit timeline.
5. **Interviews Schedule** — Consolidated view of all upcoming and completed rounds across every company.
