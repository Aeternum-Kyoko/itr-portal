# Backend Deployment Requirements

Everything needed to deploy the CAOS backend to Railway (or any container platform).

---

## 1. Infrastructure Services

### PostgreSQL Database (Required)
- **Version:** PostgreSQL 16+ (Railway provides managed PostgreSQL)
- **Database name:** `itr_portal` (auto-created by Railway)
- **Connection string format:** `postgresql://user:password@host:port/itr_portal`
- **Storage:** ~50MB sufficient for seed data + demo users

### ML Service (Optional but recommended)
- **URL:** Set `ML_SERVICE_URL` env var to the ML service's Railway URL
- **If unavailable:** Backend falls back to rule-based heuristics (non-critical)
- **Ports:** 8000 (internal), accessed via `ML_SERVICE_URL`

---

## 2. Environment Variables

### Required (App won't start without these)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/itr_portal` |
| `JWT_SECRET` | Access token signing secret (min 32 chars) | `my_super_secret_jwt_key_12345_abcdef` |
| `JWT_REFRESH_SECRET` | Refresh token signing secret (min 32 chars) | `my_super_secret_refresh_key_67890_abcdef` |

### Required for Production

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port (Railway sets this automatically) | `5000` |
| `NODE_ENV` | Environment | `production` |
| `FRONTEND_URL` | Comma-separated allowed CORS origins | `https://caos.vercel.app,https://caos-preview.vercel.app` |
| `ML_SERVICE_URL` | ML microservice URL | `https://caos-ml.up.railway.app` |

### Optional

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |

---

## 3. NPM Dependencies

### Production Dependencies (installed in runner stage)

| Package | Purpose |
|---------|---------|
| `@prisma/client` | Database ORM |
| `express` | Web framework |
| `cors` | Cross-origin resource sharing |
| `helmet` | Security headers |
| `compression` | gzip response compression |
| `cookie-parser` | JWT cookie parsing |
| `morgan` | HTTP request logging |
| `express-rate-limit` | API rate limiting |
| `express-validator` | Request validation |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT auth tokens |
| `pdfkit` | PDF report generation |
| `uuid` | UUID generation |
| `winston` | Structured logging |
| `zod` | Schema validation |

### Dev Dependencies (only in builder stage)

| Package | Purpose |
|---------|---------|
| `prisma` | Schema migrations + client generation |
| `typescript` | TypeScript compiler |
| `ts-node` | TypeScript execution (seeds) |
| `ts-node-dev` | Dev server with auto-reload |
| `jest` | Test runner |
| `supertest` | API endpoint testing |
| `ts-jest` | Jest TypeScript support |

---

## 4. Build & Start Commands

### Build
```bash
npm ci                    # Install all dependencies
npx prisma generate       # Generate Prisma client
npm run build             # TypeScript → dist/
```

### Start (Production)
```bash
npx prisma migrate deploy # Apply pending migrations
node dist/server.js       # Start server
```

### Post-Deploy (One-time)
```bash
npm run prisma:seed                 # Main seed (users, badges, cases, quizzes)
npm run prisma:seed:supplementary   # Supplementary seed (GST cases, articles)
npm run prisma:seed:demo            # Demo student enrichment (attempts, badges, streaks)
```

---

## 5. Dockerfile (Multi-Stage)

The backend uses a **2-stage Docker build**:

1. **Builder stage:** Installs all deps (including dev), runs `prisma generate`, compiles TypeScript
2. **Runner stage:** Installs only production deps, copies `dist/` + `prisma/` + Prisma client, runs `prisma migrate deploy && node dist/server.js`

**Image size:** ~150MB (node:20-alpine + production deps)

---

## 6. Railway Configuration

File: `backend/railway.json`
```json
{
  "build": { "builder": "DOCKERFILE", "dockerfilePath": "Dockerfile" },
  "deploy": {
    "startCommand": "sh -c \"npx prisma migrate deploy && node dist/server.js\"",
    "healthcheckPath": "/api/health",
    "healthcheckTimeout": 60
  }
}
```

### Railway Service Setup
1. **Create PostgreSQL service** — Railway auto-provides `DATABASE_URL`
2. **Create backend service** — Deploy from `backend/` directory
3. **Set env vars** in Railway dashboard (see Section 2)
4. **First deploy** auto-runs migrations via start command
5. **Run seeds** via Railway shell: `npm run prisma:seed && npm run prisma:seed:supplementary && npm run prisma:seed:demo`

---

## 7. Health Check

Endpoint: `GET /api/health`

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-08-06T10:30:00.000Z",
  "uptime": 3600
}
```

Railway uses this to determine if the service is ready. Timeout: 60 seconds.

---

## 8. API Endpoints (15 route groups)

| Route | Module | Auth | Description |
|-------|--------|------|-------------|
| `/api/auth` | auth | Public | Login, register, refresh, logout |
| `/api/users` | user | Required | Profile, stats, learning progress |
| `/api/practice-cases` | practice | Required | List/get practice cases |
| `/api/attempts` | practice | Required | Start/save/submit ITR & GST attempts |
| `/api/tax` | tax | Required | Calculate tax, compare regimes |
| `/api/gst` | gst | Required | Calculate GST returns |
| `/api/recommendations` | recommendation | Required | Tax-saving recommendations |
| `/api/content` | content | Mixed | Articles (public), quizzes (auth) |
| `/api/reports` | report | Required | Generate/download PDF reports |
| `/api/admin` | admin | Admin | Manage users, cases, quizzes, articles |
| `/api/leaderboard` | gamification | Required | Global + weekly leaderboard |
| `/api/ml` | ml | Required | Proxy to ML service |
| `/api/simulation` | simulation | Required | CA case studies + AI profile |
| `/api/challenges` | challenge | Required | Daily challenges |
| `/api/learning-paths` | learningPath | Required | Structured learning paths |
| `/api/health` | — | Public | Health check |

---

## 9. Database Schema (Prisma)

Key models in `prisma/schema.prisma`:

| Model | Purpose |
|-------|---------|
| `User` | User accounts (STUDENT/ADMIN) |
| `PracticeCase` | ITR practice case definitions |
| `PracticeAttempt` | User attempt records for ITR cases |
| `GstAttempt` | User attempt records for GST cases |
| `CaseStudy` | CA simulation case study definitions |
| `CaseStudyAttempt` | User attempts for case studies |
| `QuizQuestion` | Quiz question bank |
| `QuizAttempt` | User quiz attempt records |
| `Badge` | Badge definitions |
| `UserBadge` | Badge awards (user ↔ badge) |
| `UserLearningProgress` | Per-topic learning progress |
| `DailyChallenge` | Daily challenge definitions + participation |
| `LearningPath` | Structured learning path definitions |
| `UserPathProgress` | User progress in learning paths |
| `Certificate` | Completion certificates |
| `Article` | Learning articles |
| `TaxRule` | Configurable tax rules |

---

## 10. Security Checklist for Production

- [x] Helmet (security headers)
- [x] CORS (multi-origin, configurable)
- [x] Rate limiting (200 req / 15 min)
- [x] JWT auth with refresh token rotation
- [x] Password hashing (bcrypt)
- [x] Input validation (Zod schemas)
- [x] RBAC middleware (admin-only routes)
- [x] Error handler (no stack traces in production)
- [x] Graceful shutdown (SIGTERM/SIGINT)
- [ ] **Set strong JWT secrets** (use `openssl rand -hex 32`)
- [ ] **Set `NODE_ENV=production`**
- [ ] **Set `FRONTEND_URL` to actual Vercel URL**
- [ ] **Run seeds after first deploy**
