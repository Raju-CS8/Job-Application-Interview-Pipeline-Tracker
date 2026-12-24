# TrackHire — Job Application & Interview Pipeline Tracker

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** application designed to help job seekers organize applications, schedule multi-round interviews, track follow-ups, and analyze hiring funnel metrics inside a single workspace.

---

## Problem Statement

Active job seekers typically manage dozens of applications across LinkedIn, referrals, company portals, and job boards using scattered spreadsheets and notes. As the search grows, it becomes hard to:

- Track which stage each application is in (`Wishlist → Applied → Screening → Interview → Offer / Rejected / Withdrawn`)
- Keep up with upcoming interview rounds, meeting links, and overdue follow-ups
- Understand response rates and conversion trends across job channels
- Maintain a chronological history of how each application progressed

**TrackHire** replaces messy spreadsheets with a structured pipeline tracker powered by MongoDB aggregations, strict Zod validation, JWT-isolated workspaces, and a responsive React interface styled in a calm **Emerald, Forest Teal, and Obsidian** design system with **Light & Dark mode**.

---

## Key Features & User Workflows

- **Real JWT Authentication & Workspace Isolation**
  - Email/password registration and login (`POST /api/auth/register`, `POST /api/auth/login`) with `bcryptjs` password hashing (`select: false` on schema).
  - Stateless Bearer JWT verification via Express middleware; every query and mutation is scoped strictly to `req.user._id`.
  - Clean split-screen auth UI (`LoginPage` / `RegisterPage`) with password visibility toggle, Light/Dark theme switch, and real account creation.
- **Overview Dashboard (MongoDB `$facet` Aggregation)**
  - Four KPI cards with trend indicators and inline SVG sparklines: **Applications**, **Interviews**, **Offers**, and **Response Rate**.
  - **Career Radar** donut chart (`Recharts` `PieChart`) visualizing stage distribution with a live total count and legend.
  - **Upcoming Interviews** card with countdown pills (`Today`, `In 1 day`, `In X days`).
  - Dynamic **Next Steps** coaching card and stage-aware **Motivation Card**.
- **7-Column Drag-and-Drop Applications Pipeline**
  - Visual **Kanban** board across all 7 stages (`Wishlist`, `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`, `Withdrawn`) with drag-and-drop transitions and optimistic UI updates (auto-reverts if an API call fails).
  - Per-column quick-add button, instant search, filters by **Stage**, **Source**, and **Priority**, **Kanban / Table** pill toggle, and one-click **CSV Export**.
- **Application Detail Drawer & Stage-Aware Coaching**
  - Slide-over drawer displaying compensation range, recruiter contact (with one-click email copy), resume version, job URL, tags, notes, and a chronological **Pipeline History** (`statusHistory`).
  - Dynamic **stage-aware motivational banners & toasts** tailored to every stage (`applied`, `screening`, `interview`, `offer`, `rejected`, `withdrawn`).
- **Interviews Calendar & Round Management**
  - Schedule multiple rounds per application (round name, date/time, duration, interviewer, meeting link, outcome, notes). Scheduling a round on an early-stage role automatically promotes it to `interview`.
  - Dedicated **Interviews** view powered by MongoDB `$unwind` aggregation, featuring a **Calendar / List** toggle, interactive monthly calendar with event dots, countdown badges, and outcome updates.
- **Command Palette (`Ctrl+K` / `⌘K`) & Settings (`/settings`)**
  - Keyboard-driven command palette to jump between pages, create a new application, open any company's detail drawer, or sign out (`Escape` closes all modals, drawers, and the palette).
  - **Settings** page to edit profile (`name`, `targetRole`, `weeklyGoal`), switch **Time Zone** & **Light/Dark Theme**, toggle notification preferences, export workspace data to CSV, and sign out.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Axios, Recharts, Lucide Icons, Custom CSS Design System (Emerald / Teal / Obsidian + Light & Dark mode) |
| **Backend** | Node.js, Express.js, Mongoose ODM, Zod (request validation), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB (indexed schemas + `$facet` & `$unwind` Aggregation Pipelines) |
| **Security & Ops** | Helmet, CORS, Express Rate Limit, Morgan, Centralized Error Handling (`AppError`) |
| **Testing** | Jest, Supertest, MongoDB Memory Server (fallback for isolated test runs) |

---

## Application Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite Frontend (:5173)"]
    UI["Pages: Overview, Applications, Interviews, Settings, Auth"]
    CTX["AuthContext + ProtectedRoute"]
    API["Axios API Modules (JWT Interceptor)"]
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
├── .editorconfig                    # Shared formatting rules
├── .gitignore
├── package.json                     # Root scripts (install:all, dev:*, test, build, seed)
├── README.md
│
├── client/                          # React + Vite frontend
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js               # Dev server & /api proxy config
│   ├── public/
│   │   └── auth-hero.jpg            # Split-screen auth workspace visual
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  # Route definitions
│       ├── index.css                # Design tokens, Light/Dark themes & animations
│       ├── api/                     # Axios instance + domain API modules
│       │   ├── client.js
│       │   ├── auth.api.js
│       │   ├── applications.api.js
│       │   └── analytics.api.js
│       ├── components/              # Grouped by concern
│       │   ├── applications/        # ApplicationDrawer, ApplicationModal, ApplicationTable, KanbanBoard
│       │   ├── common/              # Badges, BrandMark, CompanyMonogram, EmptyState, Skeleton, StatCard, Toast
│       │   ├── dashboard/           # AnalyticsCharts
│       │   └── layout/              # AuthShell, CommandPalette, Layout, ProtectedRoute
│       ├── constants/               # Stage, priority, source & outcome metadata
│       ├── context/                 # AuthContext (JWT session state)
│       ├── hooks/                   # useToast
│       ├── pages/                   # LoginPage, RegisterPage, DashboardPage, ApplicationsPage, InterviewsPage, SettingsPage
│       └── utils/                   # exportCsv, formatters, stageMotivation
│
└── server/                          # Node.js + Express + MongoDB backend
    ├── .env.example
    ├── jest.config.js               # Jest runner & coverage configuration
    ├── package.json
    ├── scripts/
    │   └── seed.js                  # Optional CLI seed script for sample data
    ├── tests/                       # Integration test suites
    │   ├── setup.js
    │   ├── auth.test.js
    │   ├── application.test.js
    │   └── analytics.test.js
    └── src/
        ├── app.js                   # Express app setup & middleware wiring
        ├── server.js                # Entry point & graceful shutdown
        ├── config/                  # env.js & db.js
        ├── controllers/             # *.controller.js (thin HTTP handlers)
        ├── middleware/              # auth, error, validate (*.middleware.js)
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
| `GET` | `/api/health` | Public | Service health check |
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

### 4. Seed sample data (optional)
```bash
npm run seed
```
This optionally creates a sample workspace with 10 realistic applications, interview rounds, and follow-ups (`demo@trackhire.dev` / `Password123`). You can also register your own account directly on `/register`.

---

## Running the Application

Run both servers in separate terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser.

---

## Testing & Verification

### Automated Backend Integration Suite
```bash
npm test
# Or with coverage report:
npm run test:coverage
```

The suite covers **3 test files / 13 integration tests**:
1. **`auth.test.js`** — Registration, duplicate email `409`, Zod validation `400` field details, login & invalid password `401`, protected `/api/auth/me` & profile updates.
2. **`application.test.js`** — Creation with initial `statusHistory`, cross-field salary validation (`salaryMax >= salaryMin`) on create & partial update, invalid URL validation, search/filter/pagination, status transition audit logs, interview CRUD with auto-promotion to `interview`, missing round `404`, malformed ObjectId `400`, and strict cross-user isolation (`404`).
3. **`analytics.test.js`** — Single-pass MongoDB `$facet` aggregation verifying stage breakdown, response rate calculation, source effectiveness, chronological upcoming interviews, overdue follow-up detection, zero-application safety, `/api/health`, and unknown route `404` responses.

**Latest Verified Coverage (`npm run test:coverage`):**

| Layer | Statements | Functions | Lines |
| --- | --- | --- | --- |
| **Overall (`server/src`)** | **89.04%** | **92.53%** | **90.29%** |
| Routes | 100% | 100% | 100% |
| Controllers | 98.11% | 100% | 98.11% |
| Models | 97.05% | 100% | 97.05% |
| Services | 94.48% | 100% | 97.03% |
| Validators | 90.19% | 84.61% | 93.47% |

### Frontend Build Verification
```bash
npm run build
```
Verified clean production bundle via Vite (`vite build`, 0 errors).

### Known Limitations
- **Token storage:** JWT is currently stored in `localStorage` for standalone SPA simplicity; a production deployment should use `HttpOnly`, `SameSite=Strict` cookies with refresh-token rotation.
- **Email / Password Reset:** Password reset via email and automated email/calendar reminders require an external SMTP/notification provider (e.g., Resend or Nodemailer credentials).
- **Preferences persistence:** Theme, time zone, and notification toggle preferences in Settings are stored in `localStorage` on the client rather than on the user document in MongoDB.
- **Resume uploads:** Resume versions are tracked as version labels (e.g., `v2.4-fullstack`) rather than binary PDF uploads in object storage.

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used across schema design, aggregation pipelines, component refactoring, and integration testing:

1. **Mongoose Schema & Zod Cross-Field Validation**
   - *How Code0 helped:* Assisted in structuring embedded `interviewRoundSchema` and `statusHistorySchema` subdocuments in `server/src/models/application.model.js` and matching Zod schemas in `server/src/validators/application.validator.js`.
   - *Independently verified:* Caught that partial updates (`PUT /api/applications/:id`) could bypass `salaryMax >= salaryMin` if only one bound was provided; added merged-value validation in `application.service.js`.
   - *Outcome:* Consistent `400` field-level validation across both creation and updates.
2. **Single-Pass MongoDB `$facet` Analytics Aggregation**
   - *How Code0 helped:* Helped draft the `$facet` pipeline in `server/src/services/analytics.service.js` to return stage counts, source effectiveness, weekly trend, upcoming interviews, and follow-ups in one round-trip.
   - *Independently verified:* Tested zero-application accounts to prevent division-by-zero in response/offer rates and confirmed `wishlist` entries are excluded from submitted denominators.
   - *Outcome:* Fast, accurate dashboard metrics verified by `server/tests/analytics.test.js`.
3. **Modular React Architecture & State Synchronization**
   - *How Code0 helped:* Assisted in organizing `client/src/` into `api/`, `components/{applications,common,dashboard,layout}/`, `hooks/`, `constants/`, and `utils/`.
   - *Independently verified:* Verified optimistic drag-and-drop updates roll back cleanly on API error and that scheduling an interview inside `ApplicationDrawer` refreshes both the list and open drawer state.
   - *Outcome:* Maintainable, responsive React codebase with smooth stage transitions and zero stale state.
4. **Jest + Supertest Integration Test Suite**
   - *How Code0 helped:* Scaffolded integration tests in `server/tests/` for auth, applications, interviews, and analytics.
   - *Independently verified:* Added negative test cases for cross-user isolation (`404`), malformed ObjectIds (`400`), missing interview rounds (`404`), and automatic stage promotion on interview scheduling.
   - *Outcome:* 13/13 tests pass reliably against local MongoDB or MongoDB Memory Server.
