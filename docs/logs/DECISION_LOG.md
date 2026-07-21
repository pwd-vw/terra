# DECISION_LOG.md — Architecture & Technical Decisions
## TERRA  v.1

> บันทึกทุก decision ที่ส่งผลต่อ architecture, schema, protocol, หรือ trade-off  
> **ห้ามลบ entries** — supersede ด้วย decision ใหม่แทน  
> เรียงจากใหม่ไปเก่า (ใหม่อยู่บนสุด)

---

## HOW TO ADD A DECISION

```markdown
### [DECISION-NNN] [หัวข้อสั้น — จำกัด 8 คำ]
- **Date:** YYYY-MM-DD HH:MM +07:00
- **Session:** [SESSION_ID]
- **Sprint:** [SPRINT_ID]
- **Role:** [ROLE_ID]
- **Triggered by:** [เหตุการณ์หรือ issue ที่นำไปสู่การตัดสินใจ]
- **Context:** [อธิบายสถานการณ์ที่ต้องตัดสินใจ]
- **Options Considered:**
  - **Option A:** [ชื่อ] — [อธิบาย] | Pros: [...] | Cons: [...]
  - **Option B:** [ชื่อ] — [อธิบาย] | Pros: [...] | Cons: [...]
- **Decision:** Option [A/B/C/other]
- **Rationale:** [เหตุผลหลัก 2-3 ประโยค]
- **Impact:** [components ที่ได้รับผล + action required]
- **Reversible:** [Yes / No — ถ้า No อธิบายว่าทำไม]
- **Status:** `Active` | `Superseded by DECISION-YYY`
```

---

## DECISIONS

---

### [DECISION-005] Domain terra.bs4u-tech.com สำหรับ production
- **Date:** 2026-04-21 00:00 +07:00
- **Session:** 2026-04-21-ARCH-01
- **Sprint:** P0
- **Role:** ARCH
- **Triggered by:** ต้องการ deploy landing page ไปยัง production domain
- **Context:** CONTEXT.md กำหนด base URL เป็น `https://terra.bs4u-tech.com` แล้ว ต้องยืนยัน decision นี้เป็นทางการ
- **Options Considered:**
  - **Option A:** terra.bs4u-tech.com — subdomain ของ bs4u-tech.com ที่มีอยู่ | Pros: เชื่อมกับ brand หลัก, ง่ายต่อการจัดการ DNS ใน CF | Cons: ผูกกับ parent domain
  - **Option B:** terra.farm หรือ domain ใหม่ | Pros: branding เป็นอิสระ | Cons: ค่าใช้จ่ายเพิ่ม, ไม่จำเป็นสำหรับ Phase 0
- **Decision:** Option A — terra.bs4u-tech.com
- **Rationale:** สอดคล้องกับ API contract ที่กำหนดใน CONTEXT.md v0.1, ลด cognitive overhead สำหรับ Phase 0, เปลี่ยน domain ได้ในอนาคตผ่าน CF redirect
- **Impact:** wrangler.jsonc ต้องกำหนด `routes` หรือ custom domain ใน CF dashboard หลัง deploy ครั้งแรก
- **Reversible:** Yes — CF domain routing เปลี่ยนได้โดยไม่กระทบ Worker code
- **Status:** `Active`

---

### [DECISION-004] Dual design language — dark dashboard / light editorial
- **Date:** 2026-04-21 00:00 +07:00
- **Session:** 2026-04-21-ARCH-01
- **Sprint:** P0
- **Role:** ARCH
- **Triggered by:** ต้องเลือก visual design สำหรับ landing page และ blog
- **Context:** มี HTML reference 2 ไฟล์: terra-blueprint.html (dark IoT terminal) และ terra-sensor-lab-plan.html (light editorial warm tones)
- **Options Considered:**
  - **Option A:** Dark terminal เดียวทั้ง site | Pros: consistent | Cons: อ่านยากสำหรับ long-form blog content
  - **Option B:** Light editorial เดียวทั้ง site | Pros: อ่านง่าย | Cons: ไม่ match กับ IoT dashboard phase ต่อไป
  - **Option C:** Dual — dark สำหรับ landing/dashboard, light สำหรับ blog | Pros: context-appropriate | Cons: ต้องจัดการ 2 design systems
- **Decision:** Option C — Dual design language
- **Rationale:** Landing page จะกลายเป็น live dashboard ใน Phase 1 → dark terminal เหมาะสม; Blog เป็น long-form content สำหรับ readers → light editorial ดีกว่า; ใช้ CSS custom properties เพื่อลด duplication
- **Impact:** LandingView.vue ใช้ dark theme, BlogView.vue + PostView.vue ใช้ light theme; fonts แตกต่างกันต้องโหลดแยก
- **Reversible:** Yes
- **Status:** `Active`

---

### [DECISION-003] Vue Router SPA สำหรับ frontend routing
- **Date:** 2026-04-21 00:00 +07:00
- **Session:** 2026-04-21-ARCH-01
- **Sprint:** P0
- **Role:** ARCH
- **Triggered by:** ต้องรองรับ 3 page groups: landing, blog index, blog posts
- **Context:** Phase 0 ต้องการ landing page และ blog; Phase S7 ต้องการ full dashboard — ควรเลือก routing approach ที่รองรับทั้งสอง
- **Options Considered:**
  - **Option A:** Vue Router SPA (client-side) | Pros: รองรับ dashboard phase, code reuse, dev experience ดี | Cons: ต้องการ SPA fallback ที่ server
  - **Option B:** Multiple static HTML files | Pros: simple, SEO ดีกว่า | Cons: ไม่รองรับ interactive dashboard, duplicate HTML
  - **Option C:** CF Pages Functions (SSR) | Pros: SEO, server rendering | Cons: ซับซ้อนเกินสำหรับ Phase 0, overkill
- **Decision:** Option A — Vue Router SPA
- **Rationale:** Phase S7 ต้องการ React/Vue dashboard พร้อม real-time updates ซึ่ง SPA เหมาะที่สุด; `html_handling: "single-page-application"` ใน CF Assets จัดการ SPA fallback ได้โดยไม่ต้องเขียน Worker logic เพิ่ม; SEO ไม่ใช่ priority หลักสำหรับ internal dashboard
- **Routes:**
  - `/` → LandingView (project dashboard + status)
  - `/blog` → BlogView (tutorial index)
  - `/blog/:slug` → PostView (individual tutorial)
- **Impact:** ต้องเพิ่ม vue-router dependency; wrangler.jsonc ต้องมี `html_handling: "single-page-application"`; Worker fallthrough ไปยัง ASSETS
- **Reversible:** Yes — สามารถเพิ่ม SSR ใน Phase 3+ ได้
- **Status:** `Active`

---

### [DECISION-002] Cloudflare Workers + Static Assets สำหรับ SPA delivery
- **Date:** 2026-04-21 00:00 +07:00
- **Session:** 2026-04-21-ARCH-01
- **Sprint:** P0
- **Role:** ARCH
- **Triggered by:** เริ่ม Phase 0 — ต้องเลือก deployment architecture สำหรับ Vue SPA + API Worker
- **Context:** Project scaffold มี Vite + Vue 3 + @cloudflare/vite-plugin อยู่แล้ว; ต้องการ serve Vue SPA + API endpoints จาก Cloudflare
- **Options Considered:**
  - **Option A:** CF Pages + CF Workers (separate) | Pros: Pages ออกแบบมาสำหรับ static sites | Cons: 2 deployments ต้องจัดการ, wrangler config ซับซ้อนกว่า, Pages ถูก sunset บางส่วน
  - **Option B:** CF Workers + Static Assets binding (unified) | Pros: 1 deployment, @cloudflare/vite-plugin รองรับ native, Worker จัดการ API + serve assets ได้ในที่เดียว, รองรับ Phase S6 API expansion | Cons: ต้องเข้าใจ assets binding pattern
- **Decision:** Option B — CF Workers + Static Assets (unified)
- **Rationale:** @cloudflare/vite-plugin ออกแบบมาสำหรับ pattern นี้โดยตรง; unified deployment ลด ops overhead; Worker ที่รับ `/api/*` และ fallthrough ไปยัง ASSETS สำหรับ SPA เป็น pattern ที่ scalable สำหรับ Phase S6+; CF แนะนำให้ migrate จาก Pages ไปยัง Workers
- **Impact:**
  - wrangler.jsonc: เพิ่ม `assets.html_handling = "single-page-application"`, `assets.binding = "ASSETS"`
  - src/index.ts: Worker ต้อง `return env.ASSETS.fetch(request)` สำหรับ non-API routes
  - package.json: scripts เปลี่ยนเป็น `vite dev` / `vite build` + `wrangler deploy`
  - worker-configuration.d.ts: เพิ่ม `ASSETS: Fetcher` ใน Env interface
- **Reversible:** Yes — สามารถ migrate ไปยัง CF Pages ได้ในอนาคต
- **Status:** `Active`

---

### [DECISION-001] EXAMPLE: เลือก TimescaleDB แทน InfluxDB
- **Date:** 2024-01-01 00:00 +07:00
- **Session:** 2024-01-01-ARCH-01
- **Sprint:** S1
- **Role:** ARCH
- **Triggered by:** ต้องเลือก time-series database สำหรับ RPi
- **Context:** RPi มี RAM 4GB, ต้องการ time-series + relational queries, รองรับ ML feature extraction
- **Options Considered:**
  - **Option A:** InfluxDB — Native time-series, InfluxQL/Flux query | Pros: ออกแบบมาสำหรับ IoT | Cons: RAM usage สูง, Flux learning curve, License change ใน v3
  - **Option B:** TimescaleDB — PostgreSQL extension | Pros: SQL standard, ecosystem ดี, RAM ต่ำกว่า, Python/pandas integration | Cons: ไม่ใช่ pure time-series
  - **Option C:** SQLite — เรียบง่าย | Pros: ง่ายมาก | Cons: ไม่มี time-series optimizations, ไม่รองรับ concurrent writes ดี
- **Decision:** Option B — TimescaleDB
- **Rationale:** SQL standard ทำให้ IMPL และ ML pipeline ใช้ได้ง่าย, RAM footprint ต่ำเหมาะกับ RPi, PostgreSQL ecosystem รองรับ ML tools (pandas, sqlalchemy) ได้ทันที
- **Impact:** RPi Docker Compose ต้องใช้ image timescale/timescaledb:latest-pg15, schema ใน CONTEXT.md ใช้ PostgreSQL syntax
- **Reversible:** No — การ migrate data จะซับซ้อน ถ้าต้องเปลี่ยนต้องทำใน Phase 2
- **Status:** `Active`

---
