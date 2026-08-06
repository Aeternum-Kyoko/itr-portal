# Backend — CAOS API Server

Express + TypeScript + Prisma + PostgreSQL

## Quick Start

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run prisma:seed:supplementary
npm run prisma:seed:demo
npm run dev
```

Server runs on `http://localhost:5000`

## Structure

- `src/app.ts` — Express app (middleware, routes, health check)
- `src/server.ts` — Entry point + graceful shutdown
- `src/config/` — Database (Prisma client)
- `src/middleware/` — Auth, RBAC, validation, error handler
- `src/modules/` — Domain modules (auth, user, practice, tax, gst, simulation, etc.)
- `src/types/` — TypeScript type definitions
- `src/utils/` — JWT, hashing, logging, response helpers
- `prisma/` — Schema, migrations, seed scripts
- `tests/` — Jest + Supertest tests

## Module Pattern

Each module follows: `routes.ts` → `controller.ts` → `service.ts`

## Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (auto-reload) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run production server |
| `npm test` | Run tests |
| `npm run prisma:seed` | Main seed |
| `npm run prisma:seed:supplementary` | Supplementary seed |
| `npm run prisma:seed:demo` | Demo student enrichment |
| `npm run prisma:studio` | Prisma Studio (DB GUI) |
