# CLAUDE.md — TERRA Project (terra.bs4u-tech.com)

โปรเจกต์นี้อยู่ภายใต้แบรนด์ **PWD Vision Works / BS4U-TECH** — TERRA คือแพลตฟอร์ม Open Sensor สำหรับสวนลำไย ดงก๋ำ (Telemetry · Environment · Research · Real-time · Analytics)

Repo: `github.com/bs4u-tech/terra` · Live: https://terra.bs4u-tech.com · Deploy: Cloudflare Pages (via `wrangler deploy`)

---

## Stack ปัจจุบัน (อัปเดต 2026-07)

| Layer | Technology |
|---|---|
| Frontend SPA | **Vue 3 + Vite** (`src/vue/`) — ไม่ใช่ React, ไม่ใช่ Astro |
| Routing | Vue Router 4 (`createWebHistory`) |
| Edge Runtime | **Cloudflare Worker** (`src/index.ts`) — SEO injection, redirects, API |
| Static Assets | Cloudflare Pages ASSETS binding (`not_found_handling: single-page-application`) |
| Media Storage | Cloudflare R2 bucket `terra-media` (APAC) — เสิร์ฟผ่าน `media.bs4u-tech.com` |
| Config | `wrangler.jsonc` (Worker + Pages + R2 bindings) |

Firmware stack (แยก repo): **ESP32-S3 + Rust** → MQTT → Raspberry Pi 5 (gateway) → Cloudflare

---

## โครงสร้างไฟล์สำคัญ

```
src/
  index.ts              ← Cloudflare Worker (SEO injection, redirects, /api/*)
  vue/
    main.ts             ← Vue app entry
    router/index.ts     ← Routes: / /blog /blog/:slug(.*) /dashboard /admin
    views/
      LandingView.vue   ← หน้าหลัก (earth/military theme)
      BlogView.vue      ← รายการบทความ 3 track
      PostView.vue      ← อ่านบทความ
      DashboardView.vue ← Sensor dashboard mockup
      AdminView.vue     ← CMS admin (เข้าถึงผ่าน /admin ด้วย password)
    data/
      posts.ts          ← Source of truth สำหรับบทความ static (ใช้ร่วมกับ D1)

public/
  blueprint.html        ← Static page /blueprint (system architecture)
  lab.html              ← Static page /lab (sensor catalog)

docs/
  upload-media.sh       ← Script resize + WebP + upload to R2
  MEDIA.md              ← คู่มือ media pipeline
  DEPLOY.md             ← คู่มือ deploy
  logs/
    DECISION_LOG.md     ← บันทึก architecture decisions
    ISSUE_LOG.md        ← Bug tracker

firmware/               ← ESP32-S3 Rust firmware (แยกออกจาก web stack)
```

---

## Design System (Earth / Military Theme)

ทุกหน้า Vue ใช้ CSS variables ชุดเดียวกัน (อัปเดต 2026-07):

```css
/* Backgrounds */
--bg-void: #0a0c08;   --bg-surface: #111510;  --bg-panel: #161c13;
--bg-hover: #1c2418;  --bg-card: #131a10;

/* Borders */
--border-dim: #1e2a1a;  --border-card: #263320;  --border-focus: #3d5c2e;

/* Text */
--text-primary: #d4d9c8;  --text-secondary: #8a9a78;  --text-muted: #4a5a3a;

/* Accent */
--olive: #8ca050;   --olive-dim: #4a5828;  --olive-glow: rgba(140,160,80,0.08);
--cyan: #c8a832;    --cyan-dim: #6a5010;   --amber: #d4862a;
--red: #c84040;     --red-dim: #6a1818;

/* Fonts */
--font-data: 'JetBrains Mono', monospace;
--font-thai: 'Sarabun', system-ui, sans-serif;
--font-display: 'Rajdhani', system-ui, sans-serif;
```

**Nav ทุกหน้าต้องมีลิงก์ครบ:** TERRA (brand → /) · Build Log (/blog) · Dashboard (/dashboard) · Blueprint (`<a href="/blueprint">`) · Lab (`<a href="/lab">`)
- Blueprint และ Lab ใช้ `<a href>` ไม่ใช่ `<RouterLink>` เพราะเป็น static HTML นอก Vue Router

---

## Blog IA — Track System

บทความใน `posts.ts` แบ่งเป็น 3 track โดย field `track?`:

| Track | field value | URL pattern | สี |
|---|---|---|---|
| ESP32-S3 + Rust | `'rust'` | `/blog/rust/epNN-*` | green |
| Raspberry Pi | `'rpi'` | `/blog/rpi/epNN-*` | blue |
| Project Log | ไม่มี field | `/blog/log/*` หรือ slug ทั่วไป | amber |

**ห้ามชนเลข EP ข้าม track** — sensor catalog ใน `/lab` ใช้ EP ชุดของตัวเอง ไม่เกี่ยวกับ blog

Vue Router route: `{ path: '/blog/:slug(.*)', component: PostView }` — รองรับ nested slug เช่น `rust/ep01-setup`

---

## Cloudflare Worker (`src/index.ts`)

Worker ทำงานในลำดับนี้:
1. `/api/*` → `handleAPI()`
2. Blog redirect map (old URLs → new `/blog/rust/epNN-*`) → 301
3. URL มี `.html` suffix → 301 strip suffix
4. `/` หรือ `/blog` → fetch `index.html` จาก ASSETS แล้ว inject SEO meta
5. ทุก route อื่น → `env.ASSETS.fetch(request)`

**สำคัญ:** redirect ต้องเกิดก่อน ASSETS call มิฉะนั้น ASSETS จะเสิร์ฟ `.html` เก่าก่อน

---

## กติกาการทำงาน (ห้ามฝ่าฝืน)

- **ทุกครั้งที่เปลี่ยน URL ต้องตั้ง redirect** — 301 ผ่าน Worker redirect map ก่อน ASSETS call
- **ห้าม hardcode รายการบทความซ้ำในหลายหน้า** — ดึงจาก `posts.ts` เสมอ (source of truth เดียว)
- **Source of truth บทความ = `src/vue/data/posts.ts`** (สำหรับ static posts) หรือ D1 database (สำหรับ dynamic posts ที่สร้างผ่าน Admin)
- โทนเนื้อหา: ภาษาไทยเป็นหลัก แทรกศัพท์เทคนิคอังกฤษ (H2/H3, code block, กล่อง "🦀 Rust Concept" / "⚠️ คำเตือน" / "✅ วิธีแก้")

---

## R2 Media Pipeline

Bucket: `pwd-bucket` (APAC) · Custom domain: `asset.bs4u-tech.com` (ต้องตั้งใน CF Dashboard)

---

Live reference: https://terra.bs4u-tech.com/blueprint (system architecture — 4-layer model, MQTT schema, BOM, roadmap)


## แผนการปรับปรุง 22 july 2026
1. Media Storage Cloudflare R2 bucket ปรับจากการใช้ `terra-media` (APAC) — เสิร์ฟผ่าน `media.bs4u-tech.com` ไปใช้ pwd-bucket ผ่าน asset.bs4u-tech.com เพื่อให้สามารถแชร์รูปภาพร่วมกันใน ecosystem
### R2 Media Pipeline

Bucket: `pwd-bucket` (ใช้ร่วมกันทั้ง ecosystem) · Custom domain: `asset.bs4u-tech.com` 

Key convention: `terra/{track}/{slug}/{name}.webp` → เสิร์ฟที่ `https://asset.bs4u-tech.com/terra/{track}/{slug}/{name}.webp`

แปลง WebP **ในเบราว์เซอร์** ตอนอัปโหลดผ่านหน้า Admin (`AdminView.vue` → `convertToWebP()` ใช้ Canvas API) ไม่ต้องพึ่ง `cwebp`/`ffmpeg` บนเครื่อง 

2. บทความใน `posts.ts` เดิมแบ่งเป็น 3 track โดย field `track?`:`'rust'`, `'rpi'`, ไม่มี field ให้ปรับเหมือนโปรเจกต์อื่นๆ คือ kit, model, field
3. ปรับปรุง CMS form ให้มีข้อมูลสำหรับ SEO/GEO ที่มีประสิทธิภาพ รวมถึง alt Text รูปภาพด้วย
Content Taxonomy — 3 Pillars

| Track (slug) | ชื่อเสา | เนื้อหา |
|---|---|---|
| `kit` | Build Log | พัฒนาชุดอุปกรณ์ — แกะกล่อง ติดตั้ง ทดสอบฮาร์ดแวร์ |
| `model` | AI Lab | บันทึกการทดลองสร้าง AI Model — dataset, accuracy, บทเรียน, IoT ในการจัดการฟาร์ม|
| `field` | Field Application | การแสดงผลข้อมูลเซ็นเซอร์จากพื้นที่จริง (ใช้ `tags` เจาะจงโดเมนอีกชั้น) |

## Admin CMS (`/admin`)

4 แท็บ: **Posts** (สร้าง/แก้ไข/ลบ, markdown editor) 
เพิ่ม field สินค้าที่เกี่ยวข้องในฟอร์ม เหมือนกับ IRIS/GROW
·
**Upload** (อัปโหลด+แปลง WebP อัตโนมัติ) อัพโหลดไปไว้ใน pwd-bucket/terra/

· **Media** (เรียกดู/คัดลอก URL จาก R2) 
เรียกดูได้ทุก โฟลเดอร์ รวมจาก subdomain อื่น เพื่อนำลิงค์ไปใช่ร่วมกันได้ 
จัดหมวดหมู่ และ pagination ให้รองรับกรณีมีภาพ/สื่อ มากขึ้น
 · **Comments** (moderate pending/approved/rejected)

Auth: JWT (HMAC-SHA256) ผ่าน `ADMIN_SECRET` 

- **ทุก R2 key ของ TERRA ต้องขึ้นต้นด้วย `terra/`** — ป้องกันชนกับ key เดิมของ subdomain อื่น ๆ ใน bucket เดียวกัน
- **Comment ต้องผ่าน honeypot + Turnstile + time-trap + spam score + rate limit ทุกครั้ง** 
- โทนเนื้อหา: ภาษาไทยเป็นหลัก เสียง "พิวดี้ The Tech Mentor" 🦉 ตาม CLAUDE.md ระดับ global ของ PWD Vision Works