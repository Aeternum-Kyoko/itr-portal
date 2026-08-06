# Deployment Guide — Railway + Vercel

## Architecture

```
Vercel (Frontend)  ──HTTP──▶  Railway (Backend API)  ──HTTP──▶  Railway (ML Service)
                                    │
                                    ▼
                              Railway (PostgreSQL)
```

---

## Step 1: Push to GitHub

```bash
git add -A
git commit -m "Production-ready: Dockerfiles, deployment configs, structure docs"
git push origin main
```

---

## Step 2: Deploy Backend to Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select the repository, set **root directory** to `backend/`
3. Railway detects `railway.json` and `Dockerfile` automatically
4. **Add a PostgreSQL database:**
   - In the Railway project, click "+" → Database → PostgreSQL
   - Railway auto-sets `DATABASE_URL` env var
5. **Set environment variables** (Railway dashboard → Variables):

   | Variable | Value |
   |----------|-------|
   | `JWT_SECRET` | Run `openssl rand -hex 32` locally, paste result |
   | `JWT_REFRESH_SECRET` | Run `openssl rand -hex 32` locally, paste result |
   | `NODE_ENV` | `production` |
   | `FRONTEND_URL` | `https://your-app.vercel.app` (set after Step 3) |
   | `ML_SERVICE_URL` | `https://caos-ml.up.railway.app` (set after Step 4) |

6. Click **Deploy** — Railway builds the Docker image and starts the server
7. **Verify:** Visit `https://your-backend.up.railway.app/api/health` — should return `{"status":"ok"}`
8. **Run seeds** (Railway dashboard → your backend service → Settings → Shell):
   ```bash
   npm run prisma:seed
   npm run prisma:seed:supplementary
   npm run prisma:seed:demo
   ```

---

## Step 3: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **root directory** to `frontend/`
3. Vercel auto-detects Next.js framework
4. **Set environment variable:**
   - `NEXT_PUBLIC_API_URL` = `https://your-backend.up.railway.app/api`
5. Click **Deploy**
6. **Update Railway:** Set `FRONTEND_URL` to the Vercel URL (e.g. `https://caos.vercel.app`)
7. **Redeploy backend** for the CORS change to take effect

---

## Step 4: Deploy ML Service to Railway (Optional)

1. In the same Railway project, click "+" → Deploy from GitHub
2. Select the repository, set **root directory** to `ml-service/`
3. Railway detects `railway.json` and `Dockerfile`
4. **Set environment variables:**

   | Variable | Value |
   |----------|-------|
   | `ML_DATABASE_URL` | Same as backend's `DATABASE_URL` (copy from Railway) |
   | `ML_CORS_ORIGINS` | `https://your-app.vercel.app,https://your-backend.up.railway.app` |
   | `ML_LLM_PROVIDER` | `none` (or `openai`/`gemini` with API key) |

5. Click **Deploy**
6. **Update backend:** Set `ML_SERVICE_URL` to the ML service's Railway URL
7. **Verify:** Visit `https://caos-ml.up.railway.app/health`

---

## Step 5: Verify Everything Works

1. Visit your Vercel frontend URL
2. Login with `student@caos.edu / Student@1234`
3. Check dashboard loads with stats, charts, AI insights
4. Try a practice case → submit → see results
5. Check admin panel at `/admin` with `admin@caos.edu / Admin@1234`

---

## Troubleshooting

### Backend won't start
- Check `DATABASE_URL` is set (Railway PostgreSQL provides this)
- Check `JWT_SECRET` and `JWT_REFRESH_SECRET` are set (min 32 chars)
- Check logs in Railway dashboard

### Frontend can't reach API
- Verify `NEXT_PUBLIC_API_URL` is set at **build time** (Vercel env vars)
- Verify `FRONTEND_URL` on backend includes the Vercel URL
- Check browser console for CORS errors

### Database is empty
- Run seeds via Railway shell (see Step 2.8)
- Check `prisma migrate deploy` ran successfully in startup logs

### ML service errors
- Non-critical — app works without it (rule-based fallback)
- Check `ML_DATABASE_URL` matches backend's database
- Check Python dependencies installed correctly
