# CAOS — Project Structure

> **CAOS** (CA Articleship Operating Simulator) — A gamified AI-driven adaptive learning platform for Indian CA tax practice.

## Top-Level Layout

```
itr-portal/
├── backend/              # Express API server (TypeScript + Prisma + PostgreSQL)
├── frontend/             # Next.js 15 client (React 18 + Tailwind + Radix UI)
├── ml-service/           # FastAPI ML microservice (Python + scikit-learn + PyTorch)
├── shared/               # Shared TypeScript contracts (types used by both frontend & backend)
├── docs/                 # Project documentation, API specs, deployment guides
├── report/               # Academic project report files (LaTeX, PDF, screenshots)
├── start.sh              # Full-stack local startup script (PostgreSQL + Backend + ML + Frontend)
├── docker-compose.yml    # Docker Compose for all 4 services
├── .env.example          # Template for all environment variables
├── .gitignore
└── README.md             # Main project README
```

---

## Backend (`backend/`)

Node.js + Express API. Modular monolith architecture — each domain is a self-contained module.

```
backend/
├── src/
│   ├── app.ts                    # Express app setup (middleware, CORS, routes, health check)
│   ├── server.ts                 # Server entry point + graceful shutdown (SIGTERM/SIGINT)
│   │
│   ├── config/
│   │   └── database.ts           # Prisma client singleton + connection management
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts    # JWT verification (Bearer token + cookie)
│   │   ├── rbac.middleware.ts    # Role-based access control (ADMIN only routes)
│   │   ├── validate.middleware.ts# Zod schema validation for req.body/params
│   │   └── errorHandler.middleware.ts # Global error handler + ApiError class
│   │
│   ├── modules/                  # ── Domain modules (each is self-contained) ──
│   │   ├── auth/                 #   Authentication (login, register, refresh, logout)
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.routes.ts
│   │   │
│   │   ├── user/                 #   User profile & stats
│   │   │   └── user.routes.ts    #   ⚠️ Missing controller/service — logic in routes
│   │   │
│   │   ├── practice/             #   ITR & GST practice cases + attempts
│   │   │   ├── practiceCase.controller.ts
│   │   │   ├── practiceCase.routes.ts
│   │   │   ├── attempt.controller.ts
│   │   │   ├── attempt.routes.ts
│   │   │   └── attempt.service.ts
│   │   │
│   │   ├── assessment/           #   Attempt scoring engine (deductions, tax calc, grading)
│   │   │   └── assessmentEngine.service.ts
│   │   │
│   │   ├── tax/                  #   Tax computation engine (ITR slabs, surcharge, cess)
│   │   │   ├── tax.controller.ts
│   │   │   ├── tax.routes.ts
│   │   │   ├── taxEngine.service.ts          # Core tax calculation
│   │   │   ├── taxRulesData.ts               # Tax slab data for AY 2024-25, 2025-26, 2026-27
│   │   │   ├── complianceEngine.service.ts   # Section 234A/B/C/F interest & penalties
│   │   │   ├── lossSetoffEngine.service.ts   # Loss carry-forward & set-off rules
│   │   │   └── presumptiveEngine.service.ts  # Sections 44AD/44ADA/44AE
│   │   │
│   │   ├── gst/                  #   GST return filing engine
│   │   │   ├── gst.controller.ts
│   │   │   ├── gst.routes.ts
│   │   │   ├── gstEngine.service.ts          # GST calculation (CGST/SGST/IGST/cess)
│   │   │   └── gstAssessment.service.ts      # GST attempt scoring
│   │   │
│   │   ├── recommendation/       #   Tax-saving recommendation engine
│   │   │   ├── recommendation.controller.ts
│   │   │   ├── recommendation.routes.ts
│   │   │   └── recommendationEngine.service.ts
│   │   │
│   │   ├── content/              #   Articles, quizzes, learning content
│   │   │   ├── content.controller.ts
│   │   │   ├── content.routes.ts
│   │   │   └── content.service.ts
│   │   │
│   │   ├── gamification/         #   XP, levels, badges, streaks, certificates
│   │   │   ├── gamification.service.ts
│   │   │   ├── certificate.service.ts
│   │   │   ├── leaderboard.controller.ts
│   │   │   └── leaderboard.routes.ts
│   │   │
│   │   ├── challenge/            #   Daily challenges
│   │   │   ├── challenge.controller.ts
│   │   │   ├── challenge.routes.ts
│   │   │   └── challenge.service.ts
│   │   │
│   │   ├── learningPath/         #   Structured learning paths with progress tracking
│   │   │   ├── learningPath.controller.ts
│   │   │   ├── learningPath.routes.ts
│   │   │   └── learningPath.service.ts
│   │   │
│   │   ├── simulation/           #   CA simulation case studies (tiered difficulty)
│   │   │   ├── simulation.controller.ts
│   │   │   ├── simulation.routes.ts
│   │   │   ├── caseStudy.service.ts             # Case study CRUD + attempt management
│   │   │   ├── caseStudyData.ts                 # 16 case study definitions (static data)
│   │   │   ├── caseStudyAssessment.service.ts   # Multi-step rubric scoring
│   │   │   └── aiUserProfile.service.ts         # AI profile aggregation endpoint
│   │   │
│   │   ├── ml/                   #   Proxy to Python ML service (adaptive, prediction, analytics)
│   │   │   ├── ml.controller.ts
│   │   │   ├── ml.routes.ts
│   │   │   └── ml.service.ts
│   │   │
│   │   ├── report/               #   PDF report generation (PDFKit)
│   │   │   ├── report.controller.ts
│   │   │   ├── report.routes.ts
│   │   │   └── report.service.ts
│   │   │
│   │   ├── admin/                #   Admin panel (manage users, cases, quizzes, articles)
│   │   │   ├── admin.controller.ts
│   │   │   └── admin.routes.ts
│   │   │
│   │   └── schemas.ts            # ⚠️ All Zod validation schemas in one file — should be per-module
│   │
│   ├── types/
│   │   └── index.ts              # ⚠️ 408 lines — all domain types in one file
│   │
│   └── utils/
│       ├── env.utils.ts          # Environment variable validation
│       ├── jwt.utils.ts          # JWT sign/verify helpers
│       ├── hash.utils.ts         # bcrypt password hashing
│       ├── logger.utils.ts       # Winston logger configuration
│       └── response.utils.ts     # sendSuccess, sendError, sendPaginated helpers
│
├── prisma/
│   ├── schema.prisma             # Database schema (all models)
│   ├── seed.ts                   # Main seed (users, badges, practice cases, quizzes, articles)
│   ├── seed-supplementary.ts     # Supplementary seed (GST cases, extra quizzes, articles)
│   ├── seed-demo-enrichment.ts   # Demo student enrichment (attempts, badges, streaks, etc.)
│   └── migrations/               # Prisma migration files
│
├── tests/
│   ├── api.test.ts               # API endpoint tests (Supertest)
│   ├── taxEngine.test.ts         # Tax calculation unit tests
│   └── gamification.test.ts      # XP/level/badge logic tests
│
├── Dockerfile                    # Multi-stage build (builder + runner)
├── railway.json                  # Railway deployment config
├── package.json
├── tsconfig.json
└── jest.config.js
```

### Backend Module Pattern
Each module follows the **controller → service → routes** pattern:
- **`*.routes.ts`** — Express router definition (URL paths + middleware)
- **`*.controller.ts`** — Request handler (extracts data, calls service, sends response)
- **`*.service.ts`** — Business logic (database queries, calculations, domain rules)

### ⚠️ Known Issues to Fix
1. `user/` module has no controller/service — logic is inline in routes
2. `schemas.ts` is a monolith — should be split into `schemas/` per module
3. `types/index.ts` is 408 lines — should be split into domain-specific files

---

## Frontend (`frontend/`)

Next.js 15 App Router. Dark-themed glassmorphism UI with Tailwind CSS.

```
frontend/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (fonts, ThemeProvider, QueryProvider, Toaster)
│   ├── page.tsx                  # Landing page (tax calculator, features, CTA)
│   ├── globals.css               # Global styles + Tailwind layers + glass-card utility
│   │
│   ├── auth/                     # Authentication pages
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   │
│   ├── (dashboard)/              # Dashboard route group (with sidebar layout)
│   │   ├── layout.tsx            # Sidebar nav + user profile card + mobile menu
│   │   │
│   │   ├── dashboard/            # Main dashboard
│   │   │   ├── page.tsx          # Stats, charts, recent activity, AI insights
│   │   │   └── insights/page.tsx # ML-powered learning insights page
│   │   │
│   │   ├── practice/             # ITR & GST practice cases
│   │   │   ├── page.tsx          # Case list (filterable by category/difficulty)
│   │   │   ├── [id]/page.tsx     # Case attempt form
│   │   │   ├── [id]/result/page.tsx  # Attempt results + mistakes breakdown
│   │   │   ├── gst/[id]/page.tsx     # GST case attempt form
│   │   │   └── gst/[id]/result/page.tsx
│   │   │
│   │   ├── simulation/           # CA simulation case studies
│   │   │   ├── page.tsx          # Tiered case study list
│   │   │   ├── [id]/page.tsx     # Multi-step case study interface
│   │   │   └── [id]/result/page.tsx  # Rubric-based results
│   │   │
│   │   ├── challenges/           # Daily challenges
│   │   │   ├── page.tsx
│   │   │   └── [id]/leaderboard/page.tsx
│   │   │
│   │   ├── quiz/                 # Knowledge quiz
│   │   │   └── page.tsx
│   │   │
│   │   ├── learning/             # Learning center (articles)
│   │   │   ├── page.tsx          # Article list
│   │   │   └── [slug]/page.tsx   # Article reader (markdown)
│   │   │
│   │   ├── paths/                # Learning paths
│   │   │   ├── page.tsx          # Available paths
│   │   │   └── [id]/page.tsx     # Path detail with progress tracking
│   │   │
│   │   ├── leaderboard/          # Global leaderboard
│   │   │   └── page.tsx
│   │   │
│   │   ├── reports/              # Generated PDF reports
│   │   │   └── page.tsx
│   │   │
│   │   ├── rules-guide/          # Tax rules reference guide
│   │   │   └── page.tsx
│   │   │
│   │   └── profile/              # User profile
│   │       └── page.tsx
│   │
│   └── admin/                    # Admin panel (ADMIN role only)
│       ├── layout.tsx            # Admin sidebar
│       ├── page.tsx              # Admin dashboard overview
│       ├── users/page.tsx        # User management
│       ├── cases/page.tsx        # Practice case management
│       ├── quiz/page.tsx         # Quiz question management
│       ├── articles/page.tsx     # Article management
│       ├── tax-rules/page.tsx    # Tax rules configuration
│       ├── ai-content/page.tsx   # AI content generation
│       └── ml-analytics/page.tsx # ML model analytics
│
├── components/
│   ├── ui/                       # Shadcn/Radix UI primitives (21 components)
│   │   ├── button.tsx, card.tsx, input.tsx, dialog.tsx, ...
│   │   └── theme-toggle.tsx, toaster.tsx
│   │
│   ├── ml/                       # ML-powered components (10 components)
│   │   ├── ExamReadinessGauge.tsx
│   │   ├── WeakAreasRadar.tsx
│   │   ├── PerformanceForecast.tsx
│   │   ├── PredictedScore.tsx
│   │   ├── LearningStyleCard.tsx
│   │   ├── RecommendedPath.tsx
│   │   ├── AIContentStudio.tsx
│   │   ├── AIHintButton.tsx
│   │   ├── AtRiskTable.tsx
│   │   └── ClusterDistribution.tsx
│   │
│   ├── shared/                   # Shared/reusable components
│   │   ├── StatCard.tsx
│   │   ├── PageHeader.tsx
│   │   ├── PageTransition.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── DifficultyPill.tsx
│   │   ├── ConfettiBurst.tsx
│   │   └── ErrorBoundary.tsx     # ErrorBoundaryFallback component
│   │
│   ├── providers/                # Context providers
│   │   ├── QueryProvider.tsx     # React Query provider
│   │   └── ThemeProvider.tsx     # next-themes provider
│   │
│   ├── AIInsightsDashboard.tsx   # AI user profile dashboard (radar, behavioral, recommendations)
│   ├── ActivityHeatmap.tsx       # GitHub-style activity heatmap
│   ├── CountUp.tsx               # Animated number counter
│   └── WebsiteFlowTour.tsx       # Guided tour of the platform
│
├── lib/
│   ├── api.ts                    # Axios API client (all endpoint methods)
│   ├── utils.ts                  # Utility functions (cn, formatCurrency, getScoreColor, etc.)
│   └── queries/
│       └── useML.ts              # React Query hooks for ML endpoints
│
├── store/
│   └── authStore.ts              # Zustand auth store (login, logout, loadUser)
│
├── tests/
│   ├── setup.ts
│   └── taxCalculator.test.ts
│
├── Dockerfile                    # Multi-stage build (standalone output)
├── vercel.json                   # Vercel deployment config
├── next.config.js                # Next.js config (standalone, images, headers)
├── tailwind.config.ts            # Tailwind theme (glass, animations)
├── postcss.config.js
├── package.json
├── tsconfig.json
└── jest.config.js
```

---

## ML Service (`ml-service/`)

FastAPI Python microservice. Provides ML/DL endpoints for adaptive learning.

```
ml-service/
├── main.py                       # FastAPI app entry point + CORS + router registration
├── config.py                     # Pydantic settings (DB, LLM, model paths)
├── database.py                   # SQLAlchemy connection + feature extraction
│
├── routers/                      # API route handlers
│   ├── adaptive.py               # /adaptive/* — difficulty, next-cases, learning-path
│   ├── prediction.py             # /prediction/* — score, exam-readiness, weak-areas, forecast
│   ├── content.py                # /content/* — generate quiz/case/explanation/hint
│   └── analytics.py              # /analytics/* — clusters, at-risk, insights, trends
│
├── models/                       # ML/DL model implementations
│   ├── adaptive_engine.py        # Gradient boosting for difficulty recommendation
│   ├── performance_predictor.py  # Multi-task neural network (PyTorch) for score prediction
│   ├── analytics_engine.py       # K-means clustering for user segmentation
│   └── content_generator.py      # Quiz/case generation logic
│
├── nlp/                          # NLP utilities
│   ├── entity_extractor.py       # spaCy-based tax entity extraction
│   ├── explanation_generator.py  # Auto-generate explanations for answers
│   └── question_generator.py     # Generate quiz questions from content
│
├── llm/                          # LLM integration (optional, OpenAI/Gemini)
│   ├── llm_client.py             # Unified LLM client interface
│   ├── fallback.py               # Rule-based fallback when LLM unavailable
│   └── prompts.py                # Prompt templates
│
├── training/                     # Model training scripts
│   ├── prepare_data.py           # Extract & prepare training data from DB
│   ├── train_adaptive.py         # Train gradient boosting model
│   ├── train_predictor.py        # Train neural network
│   └── train_clusters.py         # Train clustering model
│
├── utils/
│   ├── data_schemas.py           # Pydantic models for API I/O
│   ├── feature_engineering.py    # User feature extraction & vectorization
│   └── metrics.py                # Model evaluation metrics
│
├── tests/
│   ├── test_adaptive.py
│   ├── test_predictor.py
│   ├── test_analytics.py
│   └── test_content.py
│
├── Dockerfile
├── railway.json
├── requirements.txt
└── .env.example
```

---

## Shared (`shared/`)

TypeScript contracts shared between frontend and backend for type safety.

```
shared/
├── index.ts          # All shared types (UserDto, TaxInputDto, ApiResponse, etc.)
└── package.json      # @caos/contracts package definition
```

---

## Documentation (`docs/`)

Project documentation, API specs, and deployment guides.

```
docs/
├── BACKEND_REQUIREMENTS.md   # Backend deployment requirements (env vars, services, packages)
├── API_REFERENCE.md          # API endpoint reference
└── DEPLOYMENT.md             # Step-by-step deployment guide (Railway + Vercel)
```

---

## Report (`report/`)

Academic project report files. **Not part of the application code.**

```
report/
├── main.tex                    # LaTeX source
├── main.pdf                    # Compiled PDF
├── certificate.docx / .pdf     # Completion certificate
├── *.docx                      # Project report parts (I, II, III)
└── screenshots/                # App screenshots for the report
```
