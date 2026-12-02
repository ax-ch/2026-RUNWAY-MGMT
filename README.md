# Victoria's Secret — Backstage Runway Director & War Room

Full-stack backstage operations application built with **React + Vite** (Frontend) and **Python + FastAPI** (Backend, in-memory store, HTTP JSON API).

## Project Structure
- `backend/` — FastAPI server (`main.py`, `data_store.py`, `models.py`, `requirements.txt`)
- `frontend/` — React + Vite UI (`src/App.jsx`, `src/api.js`, `src/components/*`, `src/index.css`)
- `docs/` — Assignment 11-1 design specification table & documentation
- `notes/` — Project requirements, data architecture, and use-case specifications
- `wireframes/` — Initial low-fidelity wireframes

## Running Locally

### 1. Start the Python Backend (Port 8000)
```powershell
cd backend
.\.venv\Scripts\uvicorn main:app --reload --port 8000
```

### 2. Start the React + Vite Frontend (Port 5173)
```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8001`.

## Demo Crew Credentials
| Crew ID | Email | Role | Passcode |
| :--- | :--- | :--- | :--- |
| `director-sarah` | `sarah@vsrunway.com` | `Show Director` | `runway26` |
| `stylist-mia` | `mia@vsrunway.com` | `Wardrobe Stylist` | `runway26` |

