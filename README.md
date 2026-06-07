# June Challenge Tracker

A 30-day personal habit tracker for June 2026 — 10 habits, tracked daily.

**Stack:** Next.js 14 (Vercel) · Express.js (Railway) · Supabase (PostgreSQL)

---

## Habits Tracked

1. 🕌 5 Prayers a day
2. 💧 Water only (no sugary drinks)
3. 🥗 No junk food
4. 😴 7–8 hours sleep
5. 🏋️ Gym 4x per week
6. 👟 10k steps daily
7. 🤲 Sadaqa once a week
8. 📵 No phone during meals
9. 🌤️ 20 min outside daily
10. ✨ Be grateful (daily gratitude note)

---

## Setup Guide

### 1. Supabase

1. Go to [supabase.com](https://supabase.com) → New project
2. Go to **SQL Editor** → paste contents of `supabase-schema.sql` → Run
3. Get credentials from **Project Settings → API**:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key (under API keys)

### 2. Backend → Railway

```bash
cd june-challenge-tracker/backend
git init
git add .
git commit -m "init: june challenge tracker backend"

# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
# Select "Empty Project", give it a name

# Set environment variables
railway variables set SUPABASE_URL=https://your-project.supabase.co
railway variables set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
railway variables set JWT_SECRET=your-long-random-secret-string-32-chars-min
railway variables set PORT=3001
railway variables set FRONTEND_URL=https://your-app.vercel.app

# Deploy
railway up
# After deploy, get your URL:
railway domain
```

Your backend URL will look like: `https://your-service.up.railway.app`

### 3. Frontend → Vercel

```bash
cd june-challenge-tracker/frontend

# Create .env.local
echo "NEXT_PUBLIC_API_URL=https://your-service.up.railway.app" > .env.local

git init
git add .
git commit -m "init: june challenge tracker frontend"

# Install Vercel CLI
npm install -g vercel

vercel login
vercel --prod
```

When prompted:
- Link to existing project? **No** → create new
- Project name: `june-challenge-tracker`
- Framework: **Next.js**
- Build command: `npm run build`
- Output dir: `.next`

After deploy, set env var in Vercel dashboard:
- **Settings → Environment Variables**
- `NEXT_PUBLIC_API_URL` = your Railway URL

Redeploy: `vercel --prod`

---

## Local Development

### Backend
```bash
cd backend
cp .env.example .env
# Fill in .env with your values
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:3001
npm install
npm run dev
```

---

## Environment Variables

### Backend (.env)
| Variable | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `JWT_SECRET` | Secret for signing JWTs (min 32 chars) |
| `PORT` | Server port (default: 3001) |
| `FRONTEND_URL` | Your Vercel frontend URL (for CORS) |

### Frontend (.env.local)
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Your Railway backend URL |

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, get JWT |
| GET | `/api/logs/:date` | Yes | Get/create log for date |
| PUT | `/api/logs/:date` | Yes | Update log for date |
| GET | `/api/logs/month/:year/:month` | Yes | Get all logs for a month |
| GET | `/api/stats` | Yes | Get aggregated stats |
| GET | `/health` | No | Health check |

---

## Free Tier Notes

- **Supabase Free**: 500MB DB, 50MB file storage — more than enough
- **Railway Free**: 5$ monthly credit (sufficient for low-traffic apps)
- **Vercel Free**: Unlimited deployments, 100GB bandwidth/month
