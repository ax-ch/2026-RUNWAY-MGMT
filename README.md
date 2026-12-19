# Victoria's Secret Inspired Backstage Runway Management

Full-stack backstage operations application built with **React + Vite** (Frontend) and **Python + FastAPI** (Backend, in-memory store, HTTP JSON API).

## Project Structure
- `backend/` — FastAPI server (`config.py`, `main.py`, `data_store.py`, `models.py`, `requirements.txt`, `conda.yml`, `.env.example`)
- `frontend/` — React + Vite UI (`package.json`, `package-lock.json`, `vite.config.js`, `.env.example`, `src/*`)
- `docs/` — Assignment design specification table & Twelve-Factor documentation (`docs/TWELVE_FACTOR.md`)
- `scripts/` — Helper scripts (`runway_health.sh`)

## GitHub Repository
- **URL:** https://github.com/ax-ch/2026-RUNWAY-MGMT

## Twelve-Factor App Principles Applied (Assignment 3)
1. **Codebase:** One codebase tracked in Git (`https://github.com/ax-ch/2026-RUNWAY-MGMT.git`), deployed across local development and Vercel production environments.
2. **Dependencies:** Explicitly declared and isolated:
   - **Backend (Python):** Pinned in `backend/requirements.txt` (for `venv`/`pip`) and declared in `backend/conda.yml` (for Conda), isolated in a dedicated environment.
   - **Frontend (JavaScript/React):** Declared in `frontend/package.json` and locked in `frontend/package-lock.json`.
3. **Config (Development Configuration):** Stored in environment variables rather than hardcoded in source files:
   - **Backend:** Loaded via `backend/config.py` using `python-dotenv` from `backend/.env` (template: `backend/.env.example`).
   - **Frontend:** Loaded via Vite `loadEnv` in `frontend/vite.config.js` and `import.meta.env` in `frontend/src/api.js` from `frontend/.env` (template: `frontend/.env.example`).
   - `.env` and `.env.local` are excluded via `.gitignore` so environment-specific secrets and configs are never committed.

See [docs/TWELVE_FACTOR.md](docs/TWELVE_FACTOR.md) for the full breakdown of each principle and variable.

## Running Locally

### 1. Start the Python Backend (Port 8000, Optional)
Using `venv` + `pip`:
```powershell
cd backend
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python main.py
```

Or using **Conda** (`conda.yml`):
```powershell
cd backend
Copy-Item .env.example .env
conda env create --file=conda.yml
conda activate runway-mgmt
python main.py
```

### 2. Start the React + Vite Frontend (Port 5173)
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`. If no backend is running, the frontend automatically falls back to a client-side `localStorage` store (`src/mockBackend.js`) seeded with the starting show data.

## Live Deployment (Vercel)
- **Live URL:** https://2026-runway-mgmt-tau.vercel.app
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

When deployed standalone on Vercel (without `VITE_API_BASE`), all authentication, CRUD, dispatch, and reset features run in-browser via `localStorage`. Member profiles are rendered in `frontend/src/components/TeamPage.jsx` (accessible from both the login screen and the **Our Team** tab).

## Demo Crew Credentials
| Crew ID | Email | Role | Passcode |
| :--- | :--- | :--- | :--- |
| `director-sarah` | `sarah@vsrunway.com` | `Show Director` | `runway26` |
| `stylist-mia` | `mia@vsrunway.com` | `Wardrobe Stylist` | `runway26` |

