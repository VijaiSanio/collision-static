# Concord Landing — Survey & Map Complaints

Survey responses and map complaints are stored in PostgreSQL. The API runs on Node.

## Run with Docker

**Prerequisites:** Docker and Docker Compose.

```bash
# From project root
docker compose up --build
```

- **PostgreSQL:** `localhost:5433` (host) → 5432 (container), database `concord`, user/password `postgres`. Port 5433 avoids conflict with a local Postgres on 5432. Tables are created on first start via `backend/migration.sql`.
- **API:** `http://localhost:3000`
  - `GET /api/health` — health check
  - `POST /api/survey` — survey form (JSON body)
  - `POST /api/complaints` — map complaints (JSON: name, contact, complaint, lat, lng, location_address)

**Frontend (with Docker):** The API serves the `frontend/` folder. Use:
- Survey: **http://localhost:3000/Final_concord_safety_survey_v5.html**
- Map complaints: **http://localhost:3000/final%20concord_ss4a_webpage%20v1.html**

No need to set `API_BASE` when using these URLs. If you open the HTML files from disk or another server instead, set the API base before submitting:

```html
<script>window.API_BASE = 'http://localhost:3000';</script>
```

Or serve the frontend from the same origin (e.g. put `frontend/` behind the same server as the API or use a reverse proxy) so `API_BASE` can stay empty.

## Run without Docker

1. Create a PostgreSQL database (e.g. `concord`) and run `backend/migration.sql`.
2. Copy `backend/.env` (or create it) with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
3. In `backend/`: `npm install` then `npm start`. API listens on port 3000 by default (`PORT` env overrides).
4. Open `frontend/Final_concord_safety_survey_v5.html` and `frontend/final concord_ss4a_webpage v1.html`; set `window.API_BASE = 'http://localhost:3000'` if they are not on the same origin as the API.

---

## Hosting suggestions

- **All-in-one (simplest):** Deploy the stack (Node + Postgres) to a single VPS (e.g. **DigitalOcean**, **Linode**, **Hetzner**). Use Docker Compose in production (with a production Postgres password and optional reverse proxy like Nginx/Caddy in front). Serve the static HTML from Nginx/Caddy or from the Node app (e.g. `express.static('frontend')`) so the frontend and API share the same origin.
- **Managed DB + app:** Use a managed PostgreSQL (**Neon**, **Supabase**, **Railway**, **Render**) and deploy only the Node app (e.g. **Railway**, **Render**, **Fly.io**). Point `DB_*` env vars to the managed DB. Serve frontend from the same app or from **Vercel**/Netlify and set `API_BASE` to your API URL (ensure CORS allows that origin).
- **Serverless:** For survey/complaints, serverless DB (e.g. **Supabase** with PostgREST or custom functions) plus a small serverless API (**Vercel**, **Netlify Functions**) can replace the Node server; you’d migrate the two POST handlers and keep the same frontend `fetch` URLs.

For a city/small team, **Railway** or **Render** (Node + Postgres) with the frontend served by the same app is a good balance of simplicity and cost.
