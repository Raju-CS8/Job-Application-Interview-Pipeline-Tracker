<div align="center">

# TrackHire

### Your job search, organized from first application to final offer.

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application that replaces scattered spreadsheets with one structured, motivating workspace for managing applications, interview rounds, follow-ups, and hiring funnel analytics.

[![Live Frontend](https://img.shields.io/badge/Live%20App-Vercel-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://job-application-interview-pipeline.vercel.app)
[![Live API](https://img.shields.io/badge/Backend%20API-Render-0f766e?style=for-the-badge&logo=render&logoColor=white)](https://trackhire-api-1jjt.onrender.com/api/health)
[![MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-047857?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tests](https://img.shields.io/badge/Tests-13%2F13%20Passing-10b981?style=for-the-badge&logo=jest&logoColor=white)](#testing--verification)

<p>
  <a href="#live-deployment">Live Links</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#run-locally">Setup</a> ·
  <a href="#testing--verification">Testing</a> ·
  <a href="#ai-development-experience-code0">Code0 Experience</a>
</p>

</div>

---

## Live Deployment

| Service | Platform | URL |
| --- | --- | --- |
| **Frontend Application** | Vercel | https://job-application-interview-pipeline.vercel.app |
| **Backend REST API** | Render | https://trackhire-api-1jjt.onrender.com |
| **API Health Check** | Render | https://trackhire-api-1jjt.onrender.com/api/health |
| **Database** | MongoDB Atlas | Dedicated `TrackHire` M0 cluster (`trackhire` database) |

> **Note:** The Render backend runs on a free instance that sleeps after inactivity. The first request after idle may take ~30–50 seconds to wake up.

---

## Screenshots

### Split-Screen Authentication (Emerald & Obsidian Theme + Light/Dark Toggle)
![TrackHire Login Screen](docs/screenshots/login.jpg)

### Overview Dashboard (Sparkline KPIs, Career Radar, Next Steps & Motivation Card)
![TrackHire Overview Dashboard](docs/screenshots/overview.png)

---

## Problem Statement

Active job seekers juggle dozens of applications across LinkedIn, referrals, career portals, and job boards using fragmented spreadsheets and notes. TrackHire solves this by providing:

- One clear pipeline across all **7 stages**: `Wishlist → Applied → Screening → Interview → Offer / Rejected / Withdrawn`
- Multi-round interview scheduling with meeting links, countdowns, and automatic stage promotion
- Real-time funnel analytics (response rate, offer rate, stage breakdown, source effectiveness) powered by MongoDB aggregations
- A chronological **Pipeline History** (`statusHistory`) audit log for every application

---

## Features

- **Real JWT Authentication & User Isolation**
  - Email/password registration and login with `bcryptjs` password hashing (`select: false` on Mongoose schema).
  - Protected routes enforced via Bearer JWT middleware; every database query is strictly scoped to `req.user._id`.
- **Overview Dashboard (MongoDB `$facet` Aggregation)**
  - Four KPI cards with trend cues and SVG sparklines: **Applications**, **Interviews**, **Offers**, and **Response Rate**.
  - **Career Radar** donut chart (`Recharts`) with live stage distribution and legend.
  - **Upcoming Interviews** widget with countdown badges (`Today`, `In 1 day`, `In X days`).
  - Dynamic **Next Steps** coaching panel and stage-aware **Motivation Card**.
- **7-Column Drag-and-Drop Applications Pipeline**
  - Smooth drag-and-drop Kanban board across all 7 stages with optimistic updates and automatic rollback on error.
  - Instant search, filters by **Stage**, **Source**, and **Priority**, **Kanban / Table** toggle, and one-click **CSV Export**.
- **Application Detail Drawer & Stage-Aware Coaching**
  - Slide-over drawer with compensation range, recruiter contact (one-click copy), resume version, job URL, tags, notes, and audit timeline.
  - Dynamic motivational banners & toasts tailored to every stage (`applied`, `screening`, `interview`, `offer`, `rejected`, `withdrawn`).
- **Interviews Calendar & Round Management**
  - Schedule multiple interview rounds per role; scheduling on an early-stage application automatically promotes it to `interview`.
  - **Calendar / List** toggle with an interactive monthly calendar highlighting interview days.
- **Command Palette (`Ctrl+K` / `⌘K`) & Settings (`/settings`)**
  - Global keyboard palette to jump between pages, add an application, open any company drawer, or sign out.
  - Account settings for profile, target role, weekly goal, time zone, working **Light / Dark theme**, notifications toggle, and CSV data export.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Axios, Recharts, Lucide Icons, Custom CSS Design System (Emerald / Teal / Obsidian) |
| **Backend** | Node.js, Express.js, Mongoose ODM, Zod validation, `jsonwebtoken`, `bcryptjs` |
| **Database** | MongoDB Atlas (indexed schemas + `$facet` and `$unwind` Aggregation Pipelines) |
| **Security & Middleware** | Helmet, CORS (env-configured origin list), Express Rate Limit, Morgan, Centralized Error Handler |
| **Testing** | Jest, Supertest, MongoDB Memory Server fallback |
| **Deployment** | Vercel (Frontend + `client/vercel.json` SPA rewrites) & Render (Backend Blueprint `render.yaml`) |

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite Frontend (Vercel)"]
    UI["Pages: Overview, Applications, Interviews, Settings, Auth"]
    CTX["AuthContext + ProtectedRoute"]
    API["Axios API Modules (JWT Interceptor)"]
  end

  subgraph Server["Node.js + Express API (Render)"]
    MW["Helmet / CORS / Rate Limit / Auth / Zod Validate"]
    RT["Routes: /auth, /applications, /analytics"]
    CT["Controllers (asyncHandler)"]
    SV["Services: Auth, Application, Analytics ($facet)"]
    EH["Centralized Error Handler (AppError)"]
  end

  subgraph DB["MongoDB Atlas"]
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
├── package.json                     # Root convenience scripts
├── render.yaml                      # One-click Render Blueprint config
├── README.md
├── docs/
│   └── screenshots/                 # README UI screenshots
│       ├── login.jpg
│       └── overview.png
├── client/                          # React + Vite frontend
│   ├── vercel.json                  # SPA route rewrite config
│   ├── vite.config.js
│   ├── index.html
│   ├── package.json
│   ├── public/auth-hero.jpg
│   └── src/
│       ├── api/                     # client.js, auth.api.js, applications.api.js, analytics.api.js
│       ├── components/              # applications/, common/, dashboard/, layout/
│       ├── constants/pipeline.js
│       ├── context/AuthContext.jsx
│       ├── hooks/useToast.js
│       ├── pages/                   # Login, Register, Dashboard, Applications, Interviews, Settings
│       └── utils/                   # exportCsv.js, formatters.js, stageMotivation.js
└── server/                          # Node.js + Express + MongoDB backend
    ├── jest.config.js
    ├── package.json
    ├── scripts/seed.js              # Optional CLI seed script
    ├── tests/                       # auth.test.js, application.test.js, analytics.test.js, setup.js
    └── src/
        ├── app.js                   # Express app & middleware
        ├── server.js                # Server bootstrap & graceful shutdown
        ├── config/                  # env.js, db.js
        ├── controllers/             # *.controller.js
        ├── middleware/              # auth, error, validate (*.middleware.js)
        ├── models/                  # user.model.js, application.model.js
        ├── routes/                  # *.routes.js, index.js
        ├── services/                # *.service.js
        ├── utils/                   # AppError.js, asyncHandler.js
        └── validators/              # *.validator.js (Zod)
```

---

## API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user profile |
| `PATCH` | `/api/auth/me` | Bearer | Update `name`, `targetRole`, or `weeklyGoal` |
| `GET` | `/api/applications` | Bearer | List applications with search, filters, sort & pagination |
| `POST` | `/api/applications` | Bearer | Create application (initializes `statusHistory`) |
| `GET` | `/api/applications/:id` | Bearer | Get single application by ID |
| `PUT` | `/api/applications/:id` | Bearer | Update application fields & log stage changes |
| `PATCH` | `/api/applications/:id/status` | Bearer | Quick stage move with audit note |
| `DELETE` | `/api/applications/:id` | Bearer | Delete application |
| `POST` | `/api/applications/:id/interviews` | Bearer | Add interview round (auto-promotes early stages) |
| `PATCH` | `/api/applications/:id/interviews/:interviewId` | Bearer | Update interview round outcome or notes |
| `DELETE` | `/api/applications/:id/interviews/:interviewId` | Bearer | Delete an interview round |
| `GET` | `/api/applications/interviews/all` | Bearer | List all user interviews via `$unwind` aggregation |
| `GET` | `/api/analytics/overview` | Bearer | Single-pass `$facet` dashboard analytics |

---

## Run Locally

### 1. Clone & install
```bash
git clone https://github.com/Raju-CS8/Job-Application-Interview-Pipeline-Tracker.git
cd Job-Application-Interview-Pipeline-Tracker
npm run install:all
```

### 2. Configure environment variables
Create `server/.env` (from `server/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/trackhire
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
USE_MEMORY_DB=false
```
*(Optional: set `USE_MEMORY_DB=true` to run with an embedded in-memory MongoDB instance.)*

### 3. Seed sample data (optional) & start servers
```bash
npm run seed         # Optional demo data: demo@trackhire.dev / Password123
npm run dev:server   # Terminal 1 → http://localhost:5000
npm run dev:client   # Terminal 2 → http://localhost:5173
```

---

## Testing & Verification

```bash
npm test              # Run Jest + Supertest integration suite
npm run test:coverage # Run with coverage report
npm run build         # Verify Vite production build
```

**Verified Results:**
- **13 / 13 integration tests passing** across `auth.test.js`, `application.test.js`, and `analytics.test.js`.
- **Coverage (`server/src`):** **90.29% Lines** · **92.53% Functions** · **89.04% Statements** (`100%` routes, `98.11%` controllers, `97.05%` models, `97.03%` service lines).
- **Frontend Build:** `vite build` succeeds cleanly with zero errors.
- **Production Smoke Check:** Verified live Render health endpoint (`200 OK`) and live Vercel frontend registration flow connected to MongoDB Atlas.

### Known Limitations
- **Token storage:** JWT is stored in `localStorage` for standalone SPA simplicity; production systems should adopt `HttpOnly`, `SameSite=Strict` cookies with refresh-token rotation.
- **Email & reminders:** Password reset via email and push/email notifications require an external SMTP service (e.g., Resend or Nodemailer credentials).
- **Client preferences:** Theme, time zone, and notification toggle are persisted in `localStorage` rather than on the MongoDB user document.
- **Resume files:** Resume versions are tracked as text labels (e.g., `v2.4-fullstack`) instead of binary PDF uploads.

---

## AI Development Experience (Code0)

The **Code0 VS Code Extension** (`frigga.code0`) was used throughout development across architecture, validation, testing, and refactoring:

1. **Mongoose Schema & Zod Cross-Field Validation**
   - *How Code0 helped:* Structured embedded `interviewRoundSchema` and `statusHistorySchema` subdocuments in `application.model.js` alongside matching Zod schemas.
   - *Independently verified:* Caught that partial updates (`PUT /api/applications/:id`) could bypass `salaryMax >= salaryMin` if only one bound was sent; added merged-value checks in `application.service.js`.
   - *Outcome:* Consistent `400` field-level validation across both creation and partial updates.
2. **Single-Pass MongoDB `$facet` Analytics Aggregation**
   - *How Code0 helped:* Drafted the `$facet` pipeline in `analytics.service.js` returning stage counts, source stats, weekly trend, upcoming interviews, and follow-ups in one query.
   - *Independently verified:* Tested empty workspaces (preventing division-by-zero in response/offer rates) and excluded `wishlist` items from submitted denominators.
   - *Outcome:* Verified accurate metrics in `server/tests/analytics.test.js`.
3. **Modular React Architecture & Drag-and-Drop State**
   - *How Code0 helped:* Organized `client/src/` cleanly into `api/`, `components/{applications,common,dashboard,layout}/`, `hooks/`, `constants/`, and `utils/`.
   - *Independently verified:* Verified optimistic Kanban stage moves roll back cleanly on API failure and that interview scheduling refreshes both list and drawer state.
   - *Outcome:* Clean, maintainable frontend using optimistic updates with rollback on failure.
4. **Jest + Supertest Integration Test Suite**
   - *How Code0 helped:* Scaffolded test suites covering auth, applications, interviews, and analytics.
   - *Independently verified:* Added negative tests for cross-user isolation (`404`), malformed ObjectIds (`400`), missing interview rounds (`404`), and automatic stage promotion.
   - *Outcome:* 13/13 tests pass reliably locally against MongoDB or MongoDB Memory Server.

---

<div align="center">

Built by **Raju P** · [GitHub](https://github.com/Raju-CS8) · [Live App](https://job-application-interview-pipeline.vercel.app)

</div>
