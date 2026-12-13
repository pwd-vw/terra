<!-- TERRA README — bs4u-tech/terra -->

<div align="center">

```
████████╗███████╗██████╗ ██████╗  █████╗
╚══██╔══╝██╔════╝██╔══██╗██╔══██╗██╔══██╗
   ██║   █████╗  ██████╔╝██████╔╝███████║
   ██║   ██╔══╝  ██╔══██╗██╔══██╗██╔══██║
   ██║   ███████╗██║  ██║██║  ██║██║  ██║
   ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝
```

**T**elemetry · **E**nvironment · **R**esearch · **R**eal-time · **A**nalytics

[![Cloudflare Workers](https://img.shields.io/badge/Deployed_on-Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://terra.bs4u-tech.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vue](https://img.shields.io/badge/Vue-3-41B883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![ESP32-S3](https://img.shields.io/badge/ESP32--S3-Rust-E43717?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)

**Multi-tenant IoT SaaS — Open Sensor Platform สำหรับสวนลำไย ดงก๋ำ เชียงใหม่**

[🌐 Live](https://terra.bs4u-tech.com) · [📊 Dashboard](https://terra.bs4u-tech.com/dashboard) · [⚙️ Blueprint](https://terra.bs4u-tech.com/blueprint)

</div>

---

## What is TERRA?

TERRA คือ **multi-tenant IoT SaaS** ที่รับข้อมูลจาก ESP32-S3 / Raspberry Pi / อุปกรณ์ใดก็ได้ที่ POST JSON ได้ — พัฒนาและใช้งานจริงที่สวนลำไย ดงก๋ำ เชียงใหม่ ภายใต้ **PWD Vision Works / BS4U-TECH**

```
ESP32-S3 (Rust)  ──MQTT──▶  Raspberry Pi 5 (Gateway)
                                     │ Cloudflare Tunnel
Generic Device   ──HTTP──▶  Cloudflare Workers + D1
                                     │
                             terra.bs4u-tech.com (Vue 3 SPA)
```

> **"Build in Public"** — เขียนโค้ด ต่อวงจร และแชร์ทุกความผิดพลาดที่เจอระหว่างทาง

---

## Current State (August 2026)

| Feature | Status |
|---------|--------|
| Google OAuth 2.0 login | ✅ Live |
| Multi-device management (CRUD + API keys) | ✅ Live |
| Telemetry ingest + rate limiting (20 req/min) | ✅ Live |
| Interactive chart (time range 1h / 6h / 24h / 7d) | ✅ Live |
| Alert rules with dashboard badge | ✅ Live |
| CSV export per device / time range | ✅ Live |
| Public share link (read-only) | ✅ Live |
| Cron cleanup — purge telemetry > 7 days | ✅ Live |
| R2 media pipeline (pwd-bucket → asset.bs4u-tech.com) | ✅ Live |
| Edge AI (TFLite on ESP32-S3) | 🔜 Phase 3 |

---

## Architecture

```
Browser
  └─ Vue 3 SPA (Vite build → Cloudflare Pages ASSETS)
       ├─ LoginView         /             Google OAuth entry
       ├─ CallbackView      /auth/callback exchange code → session cookie
       ├─ DashboardView     /dashboard    device grid + alert badges
       ├─ DeviceView        /devices/:id  telemetry, chart, alerts, config
       └─ ShareView         /share/:token public read-only feed (no login)

Cloudflare Worker  (src/index.ts)
  ├─ /api/share/:token      ← public, no auth
  ├─ /api/auth-url          ← returns Google OAuth URL as JSON
  ├─ /api/auth/exchange     ← token exchange → sets HttpOnly session cookie
  ├─ /api/auth/logout
  ├─ /api/ingest            ← device API key auth (X-API-Key header)
  └─ /api/*                 ← JWT session auth (all other routes)
       ├─ /api/me
       ├─ /api/alerts/status
       ├─ /api/devices               GET (with last_payload) / POST
       └─ /api/devices/:id
            ├─ GET / PUT / DELETE
            ├─ /regen-key            POST
            ├─ /telemetry            GET  ?since=1h|6h|24h|7d &limit=200
            ├─ /export               GET  ?format=csv &since=...
            ├─ /alert-rules          GET / POST / DELETE /:ruleId
            └─ /share                POST (generate) / DELETE (revoke)

Cloudflare D1  (terra-db)
  ├─ users
  ├─ devices
  ├─ telemetry
  └─ alert_rules

Cloudflare R2  (pwd-bucket)
  └─ terra/{track}/{slug}/{name}.webp → asset.bs4u-tech.com

Cron  (03:00 UTC daily)
  └─ DELETE telemetry WHERE received_at < now - 7 days
```

### OAuth Flow

```
1. Vue: fetch('/api/auth-url') → { url }  (sets oauth_state HttpOnly cookie)
2. Vue: window.location.href = url
3. Google → redirects to /auth/callback (handled by CallbackView)
4. Vue: fetch('/api/auth/exchange?code=...&state=...')
5. Worker: validates state, exchanges code, upserts user in D1
6. Worker: sets HttpOnly session JWT cookie (24h)
7. Vue: router.replace('/dashboard')
```

> Cloudflare SPA mode intercepts browser navigations before the Worker.
> All auth interactions use `fetch()` (XHR), never direct browser navigation to Worker paths.

---

## Project Structure

```
terra/
├── src/
│   ├── index.ts                    Cloudflare Worker — all server logic
│   ├── cloudflare-workers.d.ts     Ambient types for Worker runtime
│   └── vue/
│       ├── main.ts
│       ├── router/index.ts
│       └── views/
│           ├── LoginView.vue       Google OAuth entry
│           ├── CallbackView.vue    /auth/callback handler
│           ├── DashboardView.vue   Device grid + alert badges
│           ├── DeviceView.vue      Telemetry chart, alerts, config
│           └── ShareView.vue       Public read-only device page
│
├── migrations/
│   ├── 006_saas_tables.sql         users, devices, telemetry
│   └── 007_alerts_share.sql        alert_rules, devices.share_token
│
├── public/
│   ├── blueprint.html              Static: System Architecture
│   └── lab.html                    Static: Sensor Catalog
│
├── docs/
│   ├── DEPLOY.md
│   ├── MEDIA.md
│   └── logs/
│       ├── DECISION_LOG.md
│       └── ISSUE_LOG.md
│
├── firmware/                       ESP32-S3 Rust firmware (แยก repo)
├── index.html                      Vue SPA shell
├── wrangler.jsonc                  Worker + Pages + D1 + R2 + Cron config
├── tsconfig.json                   Vue SPA (excludes src/index.ts)
├── tsconfig.worker.json            Worker only (skipLibCheck)
└── vite.config.ts
```

---

## Database Schema

```sql
-- Users (auto-created on first Google login)
CREATE TABLE users (
  id         TEXT PRIMARY KEY,
  google_id  TEXT UNIQUE NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  avatar_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- IoT Devices
CREATE TABLE devices (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  device_type  TEXT NOT NULL DEFAULT 'generic',   -- esp32 | rpi | arduino | radxa | generic
  api_key      TEXT UNIQUE NOT NULL,              -- trk_... prefix
  description  TEXT NOT NULL DEFAULT '',
  last_seen    TEXT,
  share_token  TEXT,                              -- NULL = private, set = public share active
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Telemetry (raw JSON payloads)
CREATE TABLE telemetry (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id   TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  payload     TEXT NOT NULL,                      -- arbitrary JSON from device
  received_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_tel_device ON telemetry(device_id, received_at DESC);

-- Alert Rules (threshold monitoring)
CREATE TABLE alert_rules (
  id         TEXT PRIMARY KEY,
  device_id  TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  field      TEXT NOT NULL,                       -- JSON field name to watch
  operator   TEXT NOT NULL CHECK(operator IN ('>', '<', '>=', '<=')),
  threshold  REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_alert_device ON alert_rules(device_id);
```

---

## API Reference

### Public — No auth required

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/share/:token` | Public device info + last 200 telemetry rows |

### Device Auth — `X-API-Key` header

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/ingest` | Ingest telemetry. Body: any JSON object. Rate limit: 20 req / 60s per device. |

```bash
curl -X POST https://terra.bs4u-tech.com/api/ingest \
  -H "Content-Type: application/json" \
  -H "X-API-Key: trk_YOUR_KEY" \
  -d '{"temp": 28.5, "humidity": 65, "battery": 3.8}'
# → {"ok":true,"received_at":"2026-08-12T03:00:00.000Z"}
```

### Auth — Session management

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/auth-url` | Returns `{ url }` for Google OAuth redirect + sets `oauth_state` cookie |
| `GET` | `/api/auth/exchange?code=&state=` | Exchange OAuth code → sets HttpOnly `session` JWT cookie |
| `POST` | `/api/auth/logout` | Clears session cookie |

### Session Auth — `session` cookie (all routes below)

**User**

| Method | Path | Response |
|--------|------|----------|
| `GET` | `/api/me` | `{ id, email, name, avatar_url }` |
| `GET` | `/api/alerts/status` | `{ [device_id]: boolean }` — true if last_payload breaches any rule |

**Devices**

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/devices` | List all devices. Each row includes `last_payload` (latest telemetry JSON string) |
| `POST` | `/api/devices` | Create device. Body: `{ name, device_type?, description? }` |
| `GET` | `/api/devices/:id` | Device detail including `api_key` and `share_token` |
| `PUT` | `/api/devices/:id` | Update `name`, `device_type`, `description` |
| `DELETE` | `/api/devices/:id` | Delete device + cascade telemetry + alert_rules |
| `POST` | `/api/devices/:id/regen-key` | Generate new API key. Returns `{ api_key }` |

**Telemetry**

| Method | Path | Query params | Description |
|--------|------|-------------|-------------|
| `GET` | `/api/devices/:id/telemetry` | `since` = `1h`\|`6h`\|`24h`\|`7d` (default: all), `limit` = 1–500 (default 200) | Telemetry rows DESC |
| `GET` | `/api/devices/:id/export` | `format=csv`, `since` (same) | Download CSV. Payload fields flattened as columns. |

**Alert Rules**

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/devices/:id/alert-rules` | List rules for device |
| `POST` | `/api/devices/:id/alert-rules` | Create rule. Body: `{ field: string, operator: ">" | "<" | ">=" | "<=", threshold: number }` |
| `DELETE` | `/api/devices/:id/alert-rules/:ruleId` | Delete rule |

**Share Links**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/devices/:id/share` | Generate share token. Returns `{ share_token }`. Accessible at `/share/:token` |
| `DELETE` | `/api/devices/:id/share` | Revoke share token |

---

## Development

### Prerequisites

- Node.js 20+
- Wrangler 4+
- Cloudflare account with D1 `terra-db` and R2 `pwd-bucket`
- Google OAuth 2.0 credentials (Client ID + Secret)

### Local Dev

```bash
npm install
cp .dev.vars.example .dev.vars   # fill in OAuth credentials

npm run dev     # Vite dev server (port 5173) + Wrangler local worker
```

`.dev.vars` (never commit):
```
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=YOUR_SECRET
JWT_SECRET=any_random_string_32chars
OAUTH_REDIRECT_URI=http://localhost:5173/auth/callback
```

### TypeScript

Two tsconfig environments (incompatible globals — Cloudflare vs. DOM):

```bash
npx vue-tsc --noEmit                        # Vue SPA check
npx tsc -p tsconfig.worker.json --noEmit    # Worker check
```

### Deploy

```bash
npm run deploy
# Runs: vue-tsc --noEmit && vite build && wrangler deploy
```

### Secrets (production)

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put JWT_SECRET
```

`OAUTH_REDIRECT_URI` is set as a plain var in `wrangler.jsonc`:
```jsonc
"vars": { "OAUTH_REDIRECT_URI": "https://terra.bs4u-tech.com/auth/callback" }
```

### D1 Migrations

Run in order on first setup or when adding new migrations:

```bash
npx wrangler d1 execute terra-db --remote --file=./migrations/006_saas_tables.sql
npx wrangler d1 execute terra-db --remote --file=./migrations/007_alerts_share.sql
```

### Cron Trigger

Configured in `wrangler.jsonc`:
```jsonc
"triggers": { "crons": ["0 3 * * *"] }
```
Runs `scheduled()` handler daily at 03:00 UTC — purges telemetry older than 7 days.

Test locally:
```bash
curl "http://localhost:8787/__scheduled?cron=0+3+*+*+*"
```

---

## R2 Media Pipeline

```
pwd-bucket  (shared ecosystem bucket)
└── terra/
    └── {track}/{slug}/{name}.webp
        → https://asset.bs4u-tech.com/terra/{track}/{slug}/{name}.webp
```

- WebP conversion happens in-browser via Canvas API — no server-side tooling needed
- All TERRA keys must be prefixed `terra/` to avoid collisions with other subdomains sharing the bucket

---

## Firmware (แยก repo)

```
ESP32-S3 (N16R8)
├── Language:  Rust (esp-idf-hal)
├── Sensors:   DHT22, KS0510 soil capacitive
├── Protocol:  MQTT over WiFi → Raspberry Pi 5 gateway
└── Gateway:   cloudflared tunnel → /api/ingest
```

---

## Security

| Concern | Mechanism |
|---------|-----------|
| User auth | Google OAuth 2.0 — no passwords stored |
| Session | HMAC-SHA256 JWT, HttpOnly + Secure + SameSite=Lax cookie, 24h expiry |
| OAuth CSRF | `oauth_state` nonce in HttpOnly cookie, verified on exchange |
| Device auth | Per-device API key (`trk_` prefix, 32-char random) |
| Ingest rate limit | 20 requests / 60 seconds per device (D1 count query) |
| Secrets | `wrangler secret put` — never committed |
| Share links | Revocable token stored in `devices.share_token`, NULL = private |

---

## Contact

| | |
|--|--|
| 🌐 Live | [terra.bs4u-tech.com](https://terra.bs4u-tech.com) |
| 🏢 Parent | [bs4u-tech.com](https://www.bs4u-tech.com) |
| 💬 Facebook | [PWD Vision Works](https://facebook.com/pwdvisionworks) |
| 📧 Email | admin@pwdvisionworks.com |
| 🐙 GitHub | [github.com/bs4u-tech/terra](https://github.com/bs4u-tech/terra) |

---

<div align="center">

**TERRA** — built in public 🌱 Chiang Mai, Thailand

*by PWD Vision Works / BS4U-TECH*

</div>
