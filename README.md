# Income Tax Filing Practice & Assessment Portal (ITR Portal)

A gamified educational web application designed to help students and tax practitioners learn, practice, and test their skills in filing Indian Income Tax Returns (ITR). The platform simulates real-world tax scenarios, evaluates user filings, generates feedback reports, and gamifies the learning process with XP, levels, streaks, and badges.

---

## 🛠️ Tech Stack & Architecture

### Frontend (Next.js Client)
- **Framework:** Next.js 15 (App Router, React 18)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, PostCSS, Tailwind CSS Animate
- **State Management:** Zustand
- **UI Components:** Radix UI (Primitives), Lucide Icons, Recharts (for analytics dashboards)
- **HTTP Client:** Axios
- **Form Validation:** React Hook Form + Zod

### Backend (Express API)
- **Framework:** Express (Node.js)
- **Language:** TypeScript
- **Database ORM:** Prisma ORM
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT) with Refresh Token rotation, Cookie Parser, Bcrypt.js
- **Logging & Security:** Winston Logger, Helmet, CORS, Express Rate Limit, Morgan
- **Document Generation:** PDFKit (for generating printable PDF feedback reports)
- **Testing:** Jest + Supertest (API endpoints testing)

---

## 🚀 Key Features

1. **Interactive Practice Cases:** Step-by-step simulation of ITR filing for different income classifications (Salary, House Property, Capital Gains, Business/Profession, Other Sources).
2. **Instant Assessment & Feedback:** Automated scoring matching user calculations against verified tax slabs for Old and New regimes (for both AY 2024-25 and AY 2025-26).
3. **Downloadable PDF Reports:** Professional PDF feedback generated dynamically on the backend containing breakdown of income, deductions, and tax computations.
4. **Quiz Engine:** Multiple-choice questions testing core concepts of the Indian Income Tax Act with explanations.
5. **Gamification System:** XP, levels, badge awards, and daily streaks to keep users engaged.
6. **Study Hub:** Articles and resources categorised by difficulty (Beginner, Intermediate, Advanced).
7. **Admin Control Panel:** Manage scenarios, add/modify quiz questions, write learning articles, and configure tax rules.

---

## 📂 Project Structure

```
├── backend/                   # Node.js + Express API
│   ├── prisma/                # Prisma schema & seed scripts
│   ├── src/
│   │   ├── config/            # DB, App configurations
│   │   ├── controllers/       # Route request handlers
│   │   ├── middleware/        # JWT auth, validator, logger middlewares
│   │   ├── routes/            # REST API endpoints
│   │   ├── services/          # Core business logic (tax engine, scoring)
│   │   ├── utils/             # Helper utilities (PDF generation, response formatting)
│   │   └── server.ts          # Server entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                  # Next.js Client
│   ├── app/                   # App Router pages and layouts
│   ├── components/            # Reusable UI component library (Shadcn-based)
│   ├── lib/                   # API clients, helpers, utility functions
│   ├── store/                 # Global Zustand state stores
│   └── package.json
│
├── postgres-portable/         # Portable pre-configured PostgreSQL server (for Windows development)
├── docker-compose.yml         # Container configuration for DB and Backend
├── start-postgres.ps1         # Windows script to launch local portable PostgreSQL in background
└── run-postgres.ps1           # Windows script to run local portable PostgreSQL in foreground
```

---

## ⚙️ Development Setup

### 1. Prerequisites
- **Node.js** (v18.x or above)
- **npm** (v9.x or above)
- **Docker** (Optional, if using containerized setup)

### 2. Environment Configuration
Copy the environment variables template to both the frontend and backend:

1. Create a `backend/.env` file:
   ```env
   # Database (Docker or local PG)
   DATABASE_URL="postgresql://itr_user:itr_password@localhost:5432/itr_portal"

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   JWT_REFRESH_SECRET=your_super_secret_refresh_key_here_change_in_production
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d

   # Server Configs
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

2. Create a `frontend/.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

---

### 3. Database Setup (Choose One Option)

#### Option A: Portable Local PostgreSQL (Recommended for Windows)
If you are on Windows, you can use the preloaded portable PostgreSQL. Run the PowerShell script to initialize and boot the database server:
```powershell
# In a Windows PowerShell window:
./start-postgres.ps1
```
This script will:
- Check for existing data directory; initialize a cluster if missing.
- Launch the PostgreSQL engine on port `5432`.
- Connect and automatically create the `itr_portal` database.

#### Option B: Docker Compose
If you prefer running inside containers:
```bash
docker-compose up -d postgres
```

---

### 4. Running the Backend API
Navigate to the `backend/` directory, install dependencies, prepare the database, and run the development server:

```bash
cd backend

# Install dependencies
npm install

# Generate the Prisma Client
npm run prisma:generate

# Run migrations to set up database tables
npm run prisma:migrate

# Seed the database with default rules, badges, quiz questions, and a mock admin
npm run prisma:seed

# Start the dev API server (runs on port 5000)
npm run dev
```

> **Default Admin Account:**
> - **Email:** `admin@caos.edu`
> - **Password:** `Admin@1234`
>
> **Default Student Account:**
> - **Email:** `student@caos.edu`
> - **Password:** `Student@1234`

---

### 5. Running the Frontend Client
Open a new terminal window, navigate to the `frontend/` directory, install dependencies, and run the Next.js development server:

```bash
cd frontend

# Install dependencies
npm install

# Start development server (runs on port 3000)
npm run dev
```

Open `http://localhost:3000` in your web browser to access the portal.

---

## 🧪 Testing

The backend includes a comprehensive suite of endpoint and service tests.
To run tests:
```bash
cd backend
npm run test
```

To run test coverage reports:
```bash
npm run test:coverage
```

---

## 🚀 Deployment

### Backend → Railway
1. Create a new project on [Railway](https://railway.app)
2. Deploy from GitHub repo, select the `backend/` directory as root
3. Add a PostgreSQL database service in Railway
4. Set environment variables:
   - `DATABASE_URL` — Railway's PostgreSQL connection string
   - `JWT_SECRET` — at least 32 characters
   - `JWT_REFRESH_SECRET` — at least 32 characters
   - `FRONTEND_URL` — your Vercel frontend URL (e.g. `https://your-app.vercel.app`)
   - `ML_SERVICE_URL` — your ML service Railway URL
   - `NODE_ENV=production`
5. Railway will automatically build using `Dockerfile` and run `prisma migrate deploy` on startup
6. After first deploy, run seeds: `npm run prisma:seed && npm run prisma:seed:supplementary && npm run prisma:seed:demo`

### Frontend → Vercel
1. Import the GitHub repo on [Vercel](https://vercel.com)
2. Set root directory to `frontend/`
3. Set environment variable:
   - `NEXT_PUBLIC_API_URL` — your Railway backend URL (e.g. `https://your-backend.up.railway.app/api`)
4. Vercel will auto-detect Next.js and build

### ML Service → Railway (optional)
1. Deploy from GitHub repo, select the `ml-service/` directory as root
2. Set environment variables:
   - `ML_DATABASE_URL` — same PostgreSQL connection string
   - `ML_CORS_ORIGINS` — comma-separated frontend + backend URLs
   - `ML_LLM_PROVIDER=none` (or `openai`/`gemini` with API key)
3. The service is non-critical — the app works without it (falls back to rule-based heuristics)
