# Frontend — CAOS Web Client

Next.js 15 + React 18 + Tailwind CSS + Radix UI

## Quick Start

```bash
npm install
npm run dev
```

App runs on `http://localhost:3000`

## Structure

- `app/` — Next.js App Router pages
  - `auth/` — Login, register
  - `(dashboard)/` — All authenticated pages (sidebar layout)
  - `admin/` — Admin panel (ADMIN role only)
- `components/` — Reusable components
  - `ui/` — Shadcn/Radix primitives (button, card, dialog, etc.)
  - `ml/` — ML-powered components (exam readiness, weak areas, predictions)
  - `shared/` — Shared components (StatCard, PageHeader, ErrorBoundary, etc.)
  - `providers/` — Context providers (React Query, Theme)
- `lib/` — API client, utilities, React Query hooks
- `store/` — Zustand state stores
- `tests/` — Jest tests

## Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |
| `npm test` | Run tests |

## Environment

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
