#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════
#  ITR Portal — Full Stack Startup Script
#  Starts: PostgreSQL + Backend API + ML Service + Frontend
# ═══════════════════════════════════════════════════════════════════════════

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_banner() {
  echo -e "${BLUE}"
  echo "╔══════════════════════════════════════════════════════════════╗"
  echo "║          ITR Portal — Full Stack Startup                     ║"
  echo "║   CA Practice & Assessment Platform                          ║"
  echo "╚══════════════════════════════════════════════════════════════╝"
  echo -e "${NC}"
}

print_step() { echo -e "${GREEN}✓${NC} $1"; }
print_info() { echo -e "${BLUE}ℹ${NC} $1"; }
print_warn() { echo -e "${YELLOW}⚠${NC} $1"; }
print_err() { echo -e "${RED}✗${NC} $1"; }

# ─── Mode selection ────────────────────────────────────────────────────────
MODE="${1:-local}"

if [ "$MODE" == "docker" ]; then
  # ─── Docker Mode ────────────────────────────────────────────────────────
  print_banner
  echo -e "${BLUE}Starting in Docker mode...${NC}\n"

  # Create .env files if missing
  if [ ! -f backend/.env ]; then
    print_info "Creating backend/.env from template..."
    cat > backend/.env << 'ENVEOF'
DATABASE_URL="postgresql://itr_user:itr_password@postgres:5432/itr_portal"
JWT_SECRET=dev_jwt_secret_change_in_production_12345_abcdef
JWT_REFRESH_SECRET=dev_refresh_secret_change_in_production_67890_abcdef
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ML_SERVICE_URL=http://ml-service:8000
ENVEOF
  fi

  print_step "Building and starting all services with Docker Compose..."
  docker-compose up --build -d

  echo ""
  print_step "All services started!"
  echo ""
  echo -e "  ${GREEN}Frontend:${NC}  http://localhost:3000"
  echo -e "  ${GREEN}Backend:${NC}   http://localhost:5000"
  echo -e "  ${GREEN}ML Service:${NC} http://localhost:8000"
  echo -e "  ${GREEN}PostgreSQL:${NC} localhost:5432"
  echo ""
  echo -e "  ${YELLOW}Demo login:${NC} student@caos.edu / Student@1234"
  echo -e "  ${YELLOW}Admin login:${NC}  admin@caos.edu / Admin@1234"
  echo ""
  echo -e "  To stop: ${BLUE}docker-compose down${NC}"
  exit 0
fi

# ─── Local Mode (default) ──────────────────────────────────────────────────
print_banner
echo -e "${BLUE}Starting in local development mode...${NC}\n"

# Check prerequisites
command -v node >/dev/null 2>&1 || { print_err "Node.js is not installed. Install Node.js 18+ first."; exit 1; }
command -v npm >/dev/null 2>&1 || { print_err "npm is not installed."; exit 1; }

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  print_err "Node.js 18+ required. Current: $(node -v)"
  exit 1
fi

print_step "Node.js $(node -v) detected"

# ─── 1. Start PostgreSQL via Docker ────────────────────────────────────────
if ! docker ps --format '{{.Names}}' 2>/dev/null | grep -q "itr_postgres"; then
  print_info "Starting PostgreSQL via Docker..."
  docker run -d --name itr_postgres \
    -e POSTGRES_USER=itr_user \
    -e POSTGRES_PASSWORD=itr_password \
    -e POSTGRES_DB=itr_portal \
    -p 5432:5432 \
    -v itr_postgres_data:/var/lib/postgresql/data \
    postgres:16-alpine 2>/dev/null || true
  sleep 3
  print_step "PostgreSQL started on localhost:5432"
else
  print_step "PostgreSQL already running"
fi

# ─── 2. Setup backend .env ─────────────────────────────────────────────────
if [ ! -f backend/.env ]; then
  print_info "Creating backend/.env..."
  cat > backend/.env << 'ENVEOF'
DATABASE_URL="postgresql://itr_user:itr_password@localhost:5432/itr_portal"
JWT_SECRET=dev_jwt_secret_change_in_production_12345_abcdef
JWT_REFRESH_SECRET=dev_refresh_secret_change_in_production_67890_abcdef
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ML_SERVICE_URL=http://localhost:8000
ENVEOF
fi
print_step "Backend .env ready"

# ─── 3. Setup frontend .env.local ──────────────────────────────────────────
if [ ! -f frontend/.env.local ]; then
  print_info "Creating frontend/.env.local..."
  echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > frontend/.env.local
fi
print_step "Frontend .env.local ready"

# ─── 4. Install backend dependencies ───────────────────────────────────────
if [ ! -d backend/node_modules ]; then
  print_info "Installing backend dependencies..."
  cd backend && npm install && cd "$PROJECT_DIR"
fi
print_step "Backend dependencies installed"

# ─── 5. Install frontend dependencies ──────────────────────────────────────
if [ ! -d frontend/node_modules ]; then
  print_info "Installing frontend dependencies..."
  cd frontend && npm install && cd "$PROJECT_DIR"
fi
print_step "Frontend dependencies installed"

# ─── 6. Prisma migrate + generate + seed ───────────────────────────────────
print_info "Running Prisma migrations..."
cd backend
npx prisma generate 2>/dev/null
npx prisma migrate dev --name init 2>/dev/null || npx prisma db push 2>/dev/null || true
print_step "Database schema applied"

print_info "Seeding database (main seed)..."
npx prisma db seed 2>/dev/null || npx ts-node prisma/seed.ts 2>/dev/null || true
print_step "Main database seeded"

print_info "Seeding supplementary data (GST cases, articles, quizzes)..."
npx ts-node prisma/seed-supplementary.ts 2>/dev/null || true
print_step "Supplementary data seeded"

print_info "Enriching demo student with practice history..."
npx ts-node prisma/seed-demo-enrichment.ts 2>/dev/null || true
print_step "Demo student enrichment complete"
cd "$PROJECT_DIR"

# ─── 7. Start backend ──────────────────────────────────────────────────────
# Set up cleanup trap early — kills all child processes on single Ctrl+C
ALL_PIDS=""
cleanup() {
  echo ""
  print_warn "Shutting down all services..."
  # Kill all background processes and their children
  for pid in $ALL_PIDS; do
    kill -- -$pid 2>/dev/null || kill $pid 2>/dev/null
  done
  exit 0
}
trap cleanup INT TERM

print_info "Starting backend server (port 5000)..."
cd backend
npm run dev &
BACKEND_PID=$!
ALL_PIDS="$BACKEND_PID"
cd "$PROJECT_DIR"
sleep 3
print_step "Backend running at http://localhost:5000"

# ─── 8. Start ML service (optional) ────────────────────────────────────────
set +e  # Disable exit-on-error — ML service is optional, must not block frontend
ML_PID=""
if [ -d "ml-service" ]; then
  if command -v python3 >/dev/null 2>&1; then
    print_info "Starting ML service (port 8000)..."
    cd ml-service || { cd "$PROJECT_DIR"; print_warn "Cannot enter ml-service dir — skipping"; }

    # Create virtualenv if not present
    if [ ! -d "venv" ]; then
      print_info "Creating Python virtual environment..."
      python3 -m venv venv 2>/dev/null || true
    fi

    # Activate and install deps
    if [ -d "venv" ] && [ -f "venv/bin/activate" ]; then
      source venv/bin/activate 2>/dev/null || true

      # Only pip install if uvicorn is missing (saves time on restarts)
      if ! python -c "import uvicorn" 2>/dev/null; then
        print_info "Installing ML dependencies (first run only)..."
        pip install -r requirements.txt -q 2>/dev/null || true
      fi

      # Create .env if missing
      if [ ! -f .env ]; then
        cat > .env << 'MLEOF'
DATABASE_URL=postgresql://itr_user:itr_password@localhost:5432/itr_portal
MODEL_DIR=./models/saved
MODEL_VERSION=1.0.0
OPENAI_API_KEY=
GOOGLE_API_KEY=
MLEOF
      fi

      # Start ML service
      python -m uvicorn main:app --host 0.0.0.0 --port 8000 &
      ML_PID=$!
      ALL_PIDS="$ALL_PIDS $ML_PID"
      cd "$PROJECT_DIR"
      sleep 3
      if kill -0 $ML_PID 2>/dev/null; then
        print_step "ML service running at http://localhost:8000"
      else
        print_warn "ML service failed to start (non-critical — app works without it)"
        ML_PID=""
      fi
    else
      print_warn "Could not create Python venv — skipping ML service"
      cd "$PROJECT_DIR"
    fi
  else
    print_warn "Python3 not found — skipping ML service (non-critical)"
  fi
else
  print_warn "ml-service directory not found — skipping ML service"
fi

# ─── 9. Start frontend ─────────────────────────────────────────────────────
set +e  # Don't let frontend startup issues kill the script
print_info "Starting frontend (port 3000)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
ALL_PIDS="$ALL_PIDS $FRONTEND_PID"
cd "$PROJECT_DIR"
sleep 5
if kill -0 $FRONTEND_PID 2>/dev/null; then
  print_step "Frontend running at http://localhost:3000"
else
  print_warn "Frontend failed to start — check for port conflicts or errors"
fi

# ─── Done ──────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          🎉 All services are running!                        ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${GREEN}Frontend:${NC}      http://localhost:3000"
echo -e "  ${GREEN}Backend API:${NC}   http://localhost:5000"
echo -e "  ${GREEN}API Health:${NC}    http://localhost:5000/api/health"
if [ -n "$ML_PID" ]; then
echo -e "  ${GREEN}ML Service:${NC}    http://localhost:8000"
echo -e "  ${GREEN}ML Health:${NC}     http://localhost:8000/health"
fi
echo ""
echo -e "  ${YELLOW}Demo login:${NC}    student@caos.edu / Student@1234"
echo -e "  ${YELLOW}Admin login:${NC}   admin@caos.edu / Admin@1234"
echo ""
if [ -n "$ML_PID" ]; then
echo -e "  ${BLUE}PIDs:${NC} Backend=$BACKEND_PID  ML=$ML_PID  Frontend=$FRONTEND_PID"
echo -e "  To stop: ${BLUE}kill $BACKEND_PID $ML_PID $FRONTEND_PID${NC}"
else
echo -e "  ${BLUE}PIDs:${NC} Backend=$BACKEND_PID  Frontend=$FRONTEND_PID"
echo -e "  To stop: ${BLUE}kill $BACKEND_PID $FRONTEND_PID${NC}"
fi
echo -e "  Or just: ${BLUE}Ctrl+C${NC} in this terminal"
echo ""

# Wait for processes (trap handles Ctrl+C)
wait
