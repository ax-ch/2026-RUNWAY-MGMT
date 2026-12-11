# Victoria's Secret Inspired Backstage Runway Management

Full-stack backstage operations application built with **React + Vite** (Frontend) and **Python + FastAPI** (Backend, in-memory store, HTTP JSON API).

## Project Structure
- `backend/` — FastAPI server (`main.py`, `data_store.py`, `models.py`, `requirements.txt`)
- `frontend/` — React + Vite UI (`src/App.jsx`, `src/api.js`, `src/mockBackend.js`, `src/components/*`, `src/index.css`)
- `docs/` — Assignment 11-1 design specification table & documentation
- `scripts/` — Helper scripts (`runway_health.sh`)

## Running Locally

### 1. Start the Python Backend (Port 8000, Optional)
```powershell
cd backend
.\.venv\Scripts\uvicorn main:app --reload --port 8000
```

### 2. Start the React + Vite Frontend (Port 5173)
```powershell
cd frontend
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

