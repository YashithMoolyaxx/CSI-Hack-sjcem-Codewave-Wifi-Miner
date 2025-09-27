# Mine My WiFi Backend (FastAPI)

A lightweight FastAPI backend that provides:

- Auth endpoints compatible with current frontend mocks: `/api/auth/login`, `/api/auth/signup`.
- Rewards endpoints with dummy catalog and redeem simulation: `/api/rewards/list`, `/api/rewards/redeem`.
- Admin endpoints backed by Supabase (reads/writes):
  - `/api/admin/earnings/latest`
  - `/api/admin/earnings/trend?days=7`
  - `/api/admin/activities/recent?limit=10`
  - `/api/admin/sessions/active`
  - `/api/admin/settings` (GET)
  - `/api/admin/settings/{setting_key}` (PUT)
  - `/api/admin/ads`
  - `/api/admin/tasks`
  - `/api/admin/profiles`

## Project Structure

```
backend/
  app/
    core/config.py
    integrations/supabase_client.py
    routers/
      __init__.py
      admin.py
      auth.py
      rewards.py
    __init__.py
    main.py
  requirements.txt
  .env.example
  README.md
```

## Setup

1) Python 3.11+ recommended. Create and activate a virtual environment.

On Windows (PowerShell):
```
python -m venv .venv
.venv\\Scripts\\Activate.ps1
```

2) Install dependencies:
```
pip install -r backend/requirements.txt
```

3) Environment variables:

- Copy `backend/.env.example` to `backend/.env` (or project-root `.env`) and set:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY` (for API calls)
  - `SUPABASE_SERVICE_ROLE_KEY` (only for seeding; keep private!)

The backend reads env via `python-dotenv`. It will look for `.env` in `backend/` or in the project root.

## Run the server

From the project root (or `backend/`), run:
```
uvicorn backend.app.main:app --reload --port 8000
```

Server will be available at:
- http://127.0.0.1:8000/api/health
- http://127.0.0.1:8000/docs (Swagger UI)

CORS is open to `http://localhost:5173` by default.

## Seed Supabase with dummy data

The seed script populates tables you listed (admin_settings, earnings_summary, profiles, user_sessions, user_activities, ads, tasks).

1) Ensure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are in your `.env`.

2) Run:
```
python -m backend.app.seed
```

This uses the Supabase service role key to perform privileged writes (to bypass RLS) for seeding.

## Frontend integration notes

- Auth: Your frontend currently calls `/api/auth/login` and `/api/auth/signup`. Point Vite dev proxy or adjust fetch base URL to `http://127.0.0.1:8000`.
- Rewards: Replace local mock usage with API calls to `/api/rewards/list` and `/api/rewards/redeem` if/when desired.
- Admin: `AdminDashboard.tsx` currently uses Supabase client directly. You can keep that, or switch to these admin endpoints if you prefer.

## Security

- Do not commit real `.env` with credentials. Use `.env.example` as a template.
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret and only use it locally for seeding or on trusted backend servers.

## Troubleshooting

- If `/api/admin/sessions/active` returns empty but you have sessions, ensure `disconnected_at` is actually NULL on active sessions.
- If you get env errors, verify `.env` path and variable names.
- Check `http://127.0.0.1:8000/docs` to interactively try endpoints.
