## Web Scraping App (Playwright + Python, Supabase, FastAPI, Next.js + Tailwind)

### Overview
Full-stack starter for scraping pages with Playwright (Python) served by FastAPI, persisting results to Supabase, and a Next.js + Tailwind UI to submit URLs and view recent scrapes.

### Prerequisites
- Node.js >= 18, npm
- Python 3.11+ (3.13 supported). For local venv, install `python3-venv` or use Docker
- Optional: Docker (backend image includes Playwright browsers)
- Supabase project (URL + anon/service key)

### Environment
Copy and fill environment variables:

```bash
cp .env.example .env
```

Backend reads `SUPABASE_URL` and a key (`SUPABASE_SERVICE_ROLE_KEY` preferred, or `SUPABASE_ANON_KEY`). Frontend uses `NEXT_PUBLIC_API_BASE` (default `http://localhost:8000`).

### Supabase Schema
Apply `supabase/schema.sql` using psql or Supabase SQL Editor.

### Install & Run
Frontend (Next.js + Tailwind):

```bash
cd frontend
npm install
npm run dev
```

Backend (FastAPI + Playwright):

Option A: Docker (recommended for Playwright browsers)
```bash
cd backend
docker build -t scraper-backend .
docker run --rm -p 8000:8000 \
  -e SUPABASE_URL -e SUPABASE_ANON_KEY -e SUPABASE_SERVICE_ROLE_KEY \
  scraper-backend
```

Option B: Local Python (user-site install)
```bash
# Install deps to user site (if venv unavailable)
pip3 install --user -r backend/requirements.txt

# Install Playwright browser (Chromium)
python3 -m playwright install chromium

# Run API
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --app-dir backend
```

### Endpoints
- `GET /health` → `{ status: "ok" }`
- `POST /scrape` → body: `{ url }`, returns scraped data and (if configured) saved record
- `GET /scrapes` → last 50 scrape records from Supabase

### Frontend
- URL input to trigger `/scrape`
- Recent list from `/scrapes`

### Notes
- CORS is open by default in `app/main.py`. Lock down in production.
- For local runs without Docker, system dependencies for Playwright may be required on some distros. Docker avoids this.
