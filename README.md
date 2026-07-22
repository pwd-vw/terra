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
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vue](https://img.shields.io/badge/Vue-3-41B883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![ESP32-S3](https://img.shields.io/badge/ESP32--S3-Rust-E43717?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Raspberry Pi](https://img.shields.io/badge/Raspberry_Pi-5-A22846?style=flat-square&logo=raspberrypi&logoColor=white)](https://www.raspberrypi.com/)

**Open Sensor Platform สำหรับสวนลำไย ดงก๋ำ เชียงใหม่**

[🌐 Live](https://terra.bs4u-tech.com) · [📝 Blog](https://terra.bs4u-tech.com/blog) · [📊 Dashboard](https://terra.bs4u-tech.com/dashboard) · [🧪 Sensor Lab](https://terra.bs4u-tech.com/lab) · [⚙️ Blueprint](https://terra.bs4u-tech.com/blueprint)

</div>

---

## 🌱 What is TERRA?

TERRA คือ **Open Sensor Platform** ที่บันทึกการพัฒนาระบบ IoT ตั้งแต่ ESP32-S3 ตัวแรกจนถึงระบบ irrigation อัตโนมัติเต็มรูปแบบ — ภายใต้ **PWD Vision Works / BS4U-TECH**

```
ESP32-S3 (Rust)
    │ MQTT / BLE
Raspberry Pi 5 (Gateway)
    │ Cloudflare Tunnel
Cloudflare Workers + D1 + R2
    │
terra.bs4u-tech.com
```

> **"Build in Public"** — เขียนโค้ด ต่อวงจร และแชร์ทุกความผิดพลาดที่เจอระหว่างทาง

---

## ✨ Current State (July 2026)

| Feature | Status |
|---------|--------|
| Vue 3 SPA + Cloudflare Workers | ✅ Live |
| Blog — 3-track CMS (D1 + static posts.ts) | ✅ Live |
| Admin CMS (Posts / Upload / Media / Comments) | ✅ Live |
| Comment & Reply system (Turnstile + moderation) | ✅ Live |
| SEO / GEO (JSON-LD, Worker-side meta injection) | ✅ Live |
| R2 Media pipeline (pwd-bucket → asset.bs4u-tech.com) | ✅ Live |
| Sensor Dashboard | 🔄 Phase 1 |
| Edge AI (TFLite on ESP32-S3) | 🔜 Phase 3 |

---

## 🗂️ Repository Structure

```
terra/
├── src/
│   ├── index.ts                  ← Cloudflare Worker (SEO injection, API, redirects)
│   └── vue/
│       ├── main.ts
│       ├── router/index.ts       ← Routes: / /blog /blog/:slug /dashboard /admin
│       ├── views/
│       │   ├── LandingView.vue
│       │   ├── BlogView.vue
│       │   ├── PostView.vue      ← markdown renderer + comment section
│       │   ├── DashboardView.vue
│       │   └── AdminView.vue     ← CMS admin (JWT auth)
│       ├── components/
│       │   └── CommentForm.vue   ← Turnstile + honeypot + timing
│       └── data/
│           └── posts.ts          ← Static posts (source of truth สำหรับ static content)
│
├── migrations/
│   ├── 001_initial.sql
│   ├── 002_add_cover_image.sql
│   ├── 003_add_seo_fields.sql
│   ├── 004_comments.sql
│   └── 005_rename_tracks.sql
│
├── public/
│   ├── blueprint.html            ← Static: System Architecture
│   └── lab.html                  ← Static: Sensor Catalog
│
├── docs/
│   ├── DEPLOY.md
│   ├── MEDIA.md
│   └── logs/
│       ├── DECISION_LOG.md
│       └── ISSUE_LOG.md
│
├── firmware/                     ← ESP32-S3 Rust firmware (แยก repo)
├── index.html                    ← Vue SPA entry
├── wrangler.jsonc                ← Cloudflare Workers config (D1 + R2 + ASSETS)
├── vite.config.ts
└── package.json
```

---

## 📝 Blog — Content Taxonomy

บทความแบ่งเป็น 3 track:

| Track | เสา | เนื้อหา | URL |
|-------|-----|---------|-----|
| `kit` | Build Log | แกะกล่อง ติดตั้ง ทดสอบฮาร์ดแวร์ | `/blog/kit/epNN-*` |
| `model` | AI Lab | dataset, accuracy, IoT farm management | `/blog/model/expNN-*` |
| `field` | Field Application | sensor data จากพื้นที่จริง | `/blog/field/*` |

---

## 🛠️ Tech Stack

### Web Platform

```
terra.bs4u-tech.com
├── Cloudflare Workers    TypeScript — SEO injection, API, redirects
├── Cloudflare Pages      ASSETS binding (SPA not_found_handling)
├── Vue 3 + Vite          Frontend SPA (@cloudflare/vite-plugin)
├── Cloudflare D1         SQLite — posts, comments
├── Cloudflare R2         pwd-bucket — media (terra/ prefix)
│                         └─ asset.bs4u-tech.com (custom domain)
└── JWT (HMAC-SHA256)     Admin auth via ADMIN_SECRET
```

### Comment System

```
Cloudflare Turnstile    proof-of-humanity CAPTCHA
Honeypot field          bot trap (hidden input)
Time-trap               submit < 3s → rejected
Spam scoring            URL count, caps, repeated chars (0–100)
IP rate limiting        D1 — max 10 comments/hour per IP hash
Admin moderation        pending / approved / rejected
```

### Firmware (แยก repo)

```
ESP32-S3 (N16R8)
├── Language:   Rust (esp-idf-hal)
├── Sensors:    DHT22, KS0510 soil capacitive
├── Protocol:   MQTT via WiFi
└── Gateway:    Raspberry Pi 5 → Cloudflare Tunnel
```

---

## 🚀 Development

### Prerequisites

- Node.js 20+
- Wrangler 4.112+
- Cloudflare account (D1 `terra-db`, R2 `pwd-bucket`)

### Local Dev

```bash
npm install
npm run dev   # Vite dev server + Wrangler local worker
```

### Deploy

```bash
npm run deploy
# = vue-tsc --noEmit && vite build && wrangler deploy
```

### D1 Migrations

```bash
# Run on remote D1 (order matters)
npx wrangler d1 execute terra-db --remote --file=./migrations/001_initial.sql
npx wrangler d1 execute terra-db --remote --file=./migrations/002_add_cover_image.sql
npx wrangler d1 execute terra-db --remote --file=./migrations/003_add_seo_fields.sql
npx wrangler d1 execute terra-db --remote --file=./migrations/004_comments.sql
npx wrangler d1 execute terra-db --remote --file=./migrations/005_rename_tracks.sql
```

### Secrets

```bash
npx wrangler secret put ADMIN_SECRET      # Admin CMS password
npx wrangler secret put TURNSTILE_SECRET  # Cloudflare Turnstile
```

---

## 📡 R2 Media Pipeline

```
pwd-bucket (shared ecosystem bucket)
└── terra/
    └── {track}/{slug}/{name}.webp
        → https://asset.bs4u-tech.com/terra/{track}/{slug}/{name}.webp
```

- WebP conversion ทำใน browser ผ่าน Canvas API (`convertToWebP()`) — ไม่ต้องพึ่ง `cwebp`/`ffmpeg`
- Admin → Upload tab → เลือกไฟล์ → แปลง → upload อัตโนมัติ
- ทุก R2 key ของ TERRA ขึ้นต้นด้วย `terra/` — ป้องกันชนกับ subdomain อื่นใน bucket เดียวกัน

---

## 🔒 Security

- **Admin**: JWT (HMAC-SHA256) expire 24h via `ADMIN_SECRET`
- **Comments**: Turnstile + honeypot + time-trap + spam score + IP rate limit
- **Secrets**: ไม่ commit `.env` — ใช้ `wrangler secret put`
- **R2**: ไม่มี public write — upload ผ่าน authenticated Admin API เท่านั้น

---

## 📬 Contact

| | |
|--|--|
| 🌐 Live | [terra.bs4u-tech.com](https://terra.bs4u-tech.com) |
| 🏢 Parent | [bs4u-tech.com](https://www.bs4u-tech.com) |
| 💬 Facebook | [PWD Vision Works](https://facebook.com/pwdvisionworks) |
| 📧 Email | admin@pwdvisionworks.com |
| 🐙 GitHub | [github.com/pwd-vw/terra](https://github.com/pwd-vw/terra) |

---

<div align="center">

**TERRA** — built in public 🌱 Chiang Mai, Thailand

*by PWD Vision Works / BS4U-TECH*

</div>
