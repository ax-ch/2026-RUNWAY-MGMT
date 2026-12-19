# Twelve-Factor App Implementation (Assignment 3)

This document maps the three required **Twelve-Factor App** principles to the **2026 Runway Management** codebase.

**GitHub Repository:** https://github.com/ax-ch/2026-RUNWAY-MGMT

---

## 1. Codebase
> *One codebase tracked in revision control, many deploys.*

- Both the frontend (`frontend/`) and backend (`backend/`) live in a single Git repository tracked on GitHub (`origin: https://github.com/ax-ch/2026-RUNWAY-MGMT.git`).
- The same codebase supports multiple deployments without branching the code:
  - **Development:** Local React + Vite dev server proxying `/api/*` to the local Python + FastAPI backend.
  - **Production:** Standalone frontend deployment on Vercel (`https://2026-runway-mgmt-tau.vercel.app`) with automatic `localStorage` fallback.

---

## 2. Dependencies
> *Explicitly declare and isolate dependencies.*

### Backend (Python)
- **Declaration (pip):** [backend/requirements.txt](../backend/requirements.txt) with exact pinned versions:
  - `fastapi==0.165.0`
  - `uvicorn[standard]==0.55.0`
  - `pydantic==2.14.4`
  - `python-dotenv==1.2.4`
- **Declaration (Conda):** [backend/conda.yml](../backend/conda.yml) (environment name: `runway-mgmt`, Python `3.13.1`, same pinned packages under `pip:`).
- **Isolation:** Uses a dedicated Python virtual environment (`backend/.venv`, ignored by Git via `.gitignore`) or a Conda environment created from `backend/conda.yml`.
- **Install (venv + pip):**
  ```powershell
  cd backend
  python -m venv .venv
  .\.venv\Scripts\pip install -r requirements.txt
  ```
- **Install (Conda):**
  ```powershell
  cd backend
  conda env create --file=conda.yml
  conda activate runway-mgmt
  ```

### Frontend (JavaScript / React)
- **Declaration:** [frontend/package.json](../frontend/package.json) and lockfile [frontend/package-lock.json](../frontend/package-lock.json).
- **Isolation:** Dependencies are installed locally inside `frontend/node_modules/` (ignored by Git via `.gitignore`).
- **Install:**
  ```powershell
  cd frontend
  npm install
  ```

---

## 3. Config (Development Configuration)
> *Store config in the environment.*

Environment-specific configuration is externalized into `.env` files (excluded from Git via `.gitignore`) with committed `.env.example` templates.

### Backend Configuration (`backend/config.py`)
Loaded via `python-dotenv` (`load_dotenv()`) and `os.getenv(...)` into an immutable `Settings` dataclass.

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `APP_NAME` | `Victoria's Secret Runway Director API` | FastAPI OpenAPI title |
| `APP_DESCRIPTION` | `In-memory backstage runway war-room backend` | FastAPI OpenAPI description |
| `APP_VERSION` | `1.0.0` | API version (also returned by `/api/health`) |
| `APP_ENV` | `development` | Active runtime environment |
| `DEBUG` | `true` | Enables FastAPI debug mode and Uvicorn reload |
| `HOST` | `127.0.0.1` | Server bind host |
| `PORT` | `8000` | Server bind port |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed CORS origins |
| `MIN_PASSCODE_LENGTH` | `8` | Minimum passcode length on crew registration |

Template: [backend/.env.example](../backend/.env.example)

### Frontend Configuration (`frontend/vite.config.js` & `frontend/src/api.js`)
Loaded via Vite's `loadEnv` at dev/build time and `import.meta.env` in the browser.

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `VITE_DEV_PORT` | `5173` | Local Vite dev server port |
| `VITE_BACKEND_URL` | `http://127.0.0.1:8000` | Vite `/api` proxy target |
| `VITE_API_BASE` | *(empty)* | External backend URL for non-proxied deployments |
| `VITE_ENABLE_LOCAL_FALLBACK` | `true` | Enables `localStorage` mock fallback if API is unreachable |

Template: [frontend/.env.example](../frontend/.env.example)
