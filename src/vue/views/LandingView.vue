<template>
  <div class="page">

    <!-- NAV -->
    <nav class="site-nav">
      <div class="nav-inner">
        <div class="nav-left">
          <RouterLink to="/" class="nav-logo">
            <span class="logo-hex">⬡</span>
            <span class="logo-word">TERRA</span>
          </RouterLink>
          <div class="nav-links">
            <RouterLink to="/" class="nav-link active"><span class="ng">◉</span>HOME</RouterLink>
            <a href="/blueprint" class="nav-link"><span class="ng">◧</span>BLUEPRINT</a>
            <RouterLink to="/dashboard" class="nav-link"><span class="ng">▦</span>DASHBOARD</RouterLink>
            <RouterLink to="/blog" class="nav-link"><span class="ng">◎</span>BLOG</RouterLink>
            <a href="/lab" class="nav-link"><span class="ng">⊟</span>LAB</a>
          </div>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="nav-pwd">PWD VISION WORKS ⟶</a>
      </div>
    </nav>

    <!-- HERO -->
    <header class="hero">
      <div class="wrap">
        <div class="badge">BUILD IN PUBLIC — SMART LONGAN FARM AUTOMATION</div>
        <h1>TERRA<span class="accent">.</span></h1>
        <p class="tagline">Telemetry Environment Research · Real-time Analytics System</p>
        <div class="hero-meta">
          <span>ESP32 × 5 nodes</span>
          <span>RPi5 hub</span>
          <span>Cloudflare Workers</span>
          <span>Node-RED automation</span>
        </div>
        <div class="hero-actions">
          <RouterLink to="/blog" class="btn-primary">Build Log</RouterLink>
          <a href="/api/v1/status" class="btn-ghost">API Status</a>
        </div>
      </div>
    </header>

    <!-- SYSTEM TOPOLOGY -->
    <section class="section wrap">
      <div class="sec-label">SYSTEM TOPOLOGY</div>
      <h2>Hardware Architecture</h2>
      <div class="topology-box">
        <pre class="topology-pre">
┌──────────────────────────────────────────────────────────────────┐
│  CLOUD                   Cloudflare Workers + D1 + R2            │
│  terra.bs4u-tech.com     API · Dashboard · Rules · Alerts        │
└───────────────────────────┬──────────────────────────────────────┘
                            │ Cloudflare Tunnel (cloudflared)
┌───────────────────────────▼──────────────────────────────────────┐
│  EDGE HUB                Raspberry Pi 5 — 192.168.10.10          │
│                          TimescaleDB · Node-RED · Mosquitto MQTT  │
│                          Docker · UPS HAT · SSD /opt/terra        │
└──┬───────────────────────────────────────────────────────────────┘
   │ WiFi AP ×2  [terra-iot / terra-cam]
   ├── NODE-S ×3  Soil sensor (moisture + temp + EC)  Solar powered
   ├── NODE-W ×1  Weather station (rain · temp · humidity · wind)
   ├── NODE-P ×1  Pump controller (SSR relay + flow meter)
   ├── NODE-V ×1  Valve controller (4-zone solenoids)
   └── IP Camera ×4  Frigate NVR
        </pre>
      </div>
    </section>

    <!-- ZONE MAP -->
    <section class="section wrap">
      <div class="sec-label">FARM ZONES</div>
      <h2>Irrigation Zones — ลำไย 120 ต้น</h2>
      <div class="zone-grid">
        <div v-for="z in zones" :key="z.id" class="zone-card" :class="z.color">
          <div class="zone-id">{{ z.id }}</div>
          <div class="zone-name">{{ z.name }}</div>
          <div class="zone-detail">{{ z.trees }} · {{ z.sensor }}</div>
        </div>
      </div>
    </section>

    <!-- PHASE ROADMAP -->
    <section class="section wrap">
      <div class="sec-label">BUILD ROADMAP</div>
      <h2>Phase Progress</h2>
      <div class="phases">
        <div v-for="phase in phases" :key="phase.id" class="phase-row">
          <div class="phase-num-col">
            <span class="phase-num" :class="{ active: phase.status === 'ACTIVE' }">{{ phase.id }}</span>
          </div>
          <div class="phase-body">
            <div class="phase-header">
              <span class="phase-status-badge" :class="`status-${phase.status.toLowerCase()}`">{{ phase.status }}</span>
              <span class="phase-title">{{ phase.title }}</span>
            </div>
            <p class="phase-desc">{{ phase.desc }}</p>
            <div class="sprint-chips">
              <span v-for="s in phase.sprints" :key="s" class="sprint-chip">{{ s }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TECH STACK -->
    <section class="section wrap">
      <div class="sec-label">TECHNOLOGY STACK</div>
      <h2>Stack</h2>
      <div class="stack-layers">
        <div v-for="layer in stack" :key="layer.name" class="stack-layer" :class="`l${layer.level}`">
          <div class="layer-header">
            <span class="layer-num">{{ layer.level }}</span>
            {{ layer.name }}
          </div>
          <div class="layer-body">
            <div class="tech-grid">
              <span v-for="t in layer.techs" :key="t" class="tech-tag">{{ t }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- BLOG CTA -->
    <section class="section wrap cta-section">
      <div class="cta-box">
        <div class="cta-label">BUILD LOG</div>
        <h2 class="cta-h">ติดตาม Build Process</h2>
        <p class="cta-desc">บันทึกทุกขั้นตอนตั้งแต่ hardware setup ถึง cloud deployment พร้อม tutorial และ source code</p>
        <RouterLink to="/blog" class="btn-primary">อ่าน Build Log →</RouterLink>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="wrap footer-inner">
        <span class="footer-brand">TERRA v0.1</span>
        <span class="footer-sep">·</span>
        <div class="footer-nav">
          <RouterLink to="/blog"      class="footer-nav-link">Build Log</RouterLink>
          <RouterLink to="/dashboard" class="footer-nav-link">Dashboard</RouterLink>
          <a href="/blueprint"        class="footer-nav-link">Blueprint</a>
          <a href="/lab"              class="footer-nav-link">Lab</a>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="footer-link">pwdvisionworks.com</a>
      </div>
    </footer>

  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'


const zones = [
  { id: 'ZONE 01', name: 'ทิศเหนือ',      trees: 'ต้น 1–30',    sensor: 'NODE-S-01', color: 'green' },
  { id: 'ZONE 02', name: 'ทิศตะวันออก',  trees: 'ต้น 31–60',   sensor: 'NODE-S-02', color: 'blue' },
  { id: 'ZONE 03', name: 'ทิศใต้',        trees: 'ต้น 61–90',   sensor: 'NODE-S-03', color: 'amber' },
  { id: 'ZONE 04', name: 'ทิศตะวันตก',   trees: 'ต้น 91–120',  sensor: 'NODE-S-01', color: 'purple' },
]

const phases = [
  {
    id: '0',
    title: 'Project Setup & Documentation',
    status: 'ACTIVE',
    desc: 'Cloudflare Workers + Vue 3, landing page, blog, architecture decisions',
    sprints: ['P0-T01', 'P0-T02', 'P0-T03', 'P0-T04', 'P0-T05'],
  },
  {
    id: '1',
    title: 'IoT Hardware + Local Automation',
    status: 'NEXT',
    desc: 'Network setup, RPi hub, ESP32 nodes, Node-RED automation, Frigate camera',
    sprints: ['S1 Network', 'S2 Soil', 'S3 Pump/Valve', 'S4 Node-RED', 'S5 Camera'],
  },
  {
    id: '2',
    title: 'Cloud API + Dashboard',
    status: 'PLANNED',
    desc: 'CF D1 sync, Workers API, dashboard, mobile PWA, LINE alerts',
    sprints: ['S6 CF API', 'S7 Dashboard', 'S8 PWA+UAT'],
  },
  {
    id: '3',
    title: 'AI/ML Irrigation Intelligence',
    status: 'FUTURE',
    desc: 'Soil moisture prediction, weather-aware scheduling, anomaly detection',
    sprints: ['ML Pipeline', 'Prediction API', 'Smart Rules'],
  },
  {
    id: '4',
    title: 'Scale & Productize',
    status: 'FUTURE',
    desc: 'Multi-farm support, commercial sensor kit, SaaS dashboard, open-source',
    sprints: ['Multi-tenant', 'Hardware Kit', 'OSS Release'],
  },
]

const stack = [
  {
    level: 1,
    name: 'FIELD SENSORS',
    techs: ['ESP32-S3', 'Capacitive Soil Sensor', 'DHT22', 'Rain Gauge', 'Flow Meter', 'SSR Relay', 'Solenoid Valve', 'Solar Panel'],
  },
  {
    level: 2,
    name: 'EDGE HUB',
    techs: ['Raspberry Pi 5', 'Mosquitto MQTT', 'Node-RED', 'TimescaleDB', 'Docker', 'Frigate NVR', 'Cloudflare Tunnel'],
  },
  {
    level: 3,
    name: 'CLOUD',
    techs: ['Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2', 'CF Access', 'TypeScript', 'Hono'],
  },
  {
    level: 4,
    name: 'FRONTEND',
    techs: ['Vue 3', 'Vite', 'Vue Router', 'Recharts', 'Leaflet', 'hls.js', 'PWA'],
  },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Sarabun:wght@400;500;600;700&display=swap');

/* ── TOKENS ── */
.page {
  --bg-void:       #0e1008;
  --bg-panel:      #161a0c;
  --bg-surface:    #1e2414;
  --bg-hover:      #252e18;
  --border-dim:    rgba(140,160,80,0.14);
  --border-card:   rgba(140,160,80,0.24);
  --border-bright: rgba(180,200,80,0.55);
  --cyan:          #c8a832;
  --green:         #7ab648;
  --green-dim:     rgba(122,182,72,0.15);
  --amber:         #d4841a;
  --amber-dim:     rgba(212,132,26,0.16);
  --blue:          #4dc9ff;
  --purple:        #c77dff;
  --text-primary:  rgba(235,225,200,0.94);
  --text-secondary:rgba(197,187,160,0.68);
  --text-muted:    rgba(150,140,110,0.55);
  --mil-tan:       #c4a882;
  --font-display:  'Rajdhani', sans-serif;
  --font-ui:       'Inter', sans-serif;
  --font-data:     'JetBrains Mono', monospace;
  --font-thai:     'Sarabun', sans-serif;
  --radius-sm:     4px;
  --radius-md:     8px;
  --shadow-card:   0 1px 8px rgba(0,0,0,0.5);

  background: var(--bg-void);
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: 15px;
  line-height: 1.65;
  min-height: 100vh;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
a { color: var(--cyan); text-decoration: none; }
a:hover { color: var(--mil-tan); text-decoration: underline; }

.wrap { max-width: 1180px; margin: 0 auto; padding: 0 32px; }

/* ── NAV ── */
.site-nav {
  position: sticky; top: 0; z-index: 50;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-card);
  height: 68px; display: flex; align-items: center;
  padding: 0 32px; backdrop-filter: blur(8px);
}
.nav-inner {
  width: 100%; max-width: 1180px; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.nav-left { display: flex; align-items: center; gap: 28px; }
.nav-logo { display: flex; align-items: center; gap: 8px; text-decoration: none; }
.logo-hex { font-size: 22px; color: var(--cyan); }
.logo-word {
  font-family: var(--font-display); font-weight: 700; font-size: 22px;
  letter-spacing: 0.08em; color: var(--text-primary);
}
.nav-links { display: flex; align-items: center; gap: 4px; }
.nav-link {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 12px; border-radius: var(--radius-sm);
  font-family: var(--font-ui); font-size: 12px; font-weight: 600;
  letter-spacing: 0.06em; color: var(--text-secondary);
  text-decoration: none; transition: color 0.2s, background 0.2s;
}
.nav-link:hover { color: var(--text-primary); background: var(--bg-hover); text-decoration: none; }
.nav-link.active, .nav-link.router-link-active {
  background: rgba(200,168,50,0.12); border: 1px solid var(--border-card);
  color: var(--text-primary);
}
.ng { color: var(--cyan); font-size: 13px; }
.nav-pwd {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 16px; border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm); color: var(--cyan);
  font-size: 12px; font-weight: 700; letter-spacing: 0.06em;
  white-space: nowrap; text-decoration: none; transition: background 0.2s;
}
.nav-pwd:hover { background: rgba(200,168,50,0.08); text-decoration: none; }

/* ── HERO ── */
.hero { padding: 60px 0 52px; border-bottom: 1px solid var(--border-card); }

.badge {
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.18em;
  color: var(--green); background: var(--green-dim);
  border: 1px solid rgba(122,182,72,0.35);
  padding: 4px 12px; display: inline-block;
  margin-bottom: 20px; border-radius: var(--radius-sm);
}

h1 {
  font-family: var(--font-display);
  font-size: clamp(52px, 9vw, 84px);
  font-weight: 700; color: var(--text-primary);
  letter-spacing: 0.02em; line-height: 0.95;
  margin-bottom: 18px;
}
.accent { color: var(--cyan); }

.tagline {
  font-family: var(--font-thai); font-size: clamp(15px, 1.8vw, 18px);
  color: var(--text-secondary); line-height: 1.6;
  margin-bottom: 20px; max-width: 560px;
}

.hero-meta {
  display: flex; gap: 28px; flex-wrap: wrap;
  font-family: var(--font-data); font-size: 12px;
  color: var(--text-muted); margin-bottom: 32px;
}
.hero-meta span::before { content: '// '; color: rgba(140,160,80,0.4); }

.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn-primary {
  display: inline-block;
  background: var(--cyan); color: #08080a;
  padding: 10px 22px; border-radius: var(--radius-sm);
  font-family: var(--font-data); font-size: 12px; font-weight: 700;
  text-decoration: none; letter-spacing: 0.05em; transition: opacity 0.2s;
}
.btn-primary:hover { opacity: 0.85; text-decoration: none; }
.btn-ghost {
  display: inline-block;
  border: 1px solid var(--border-card); color: var(--text-secondary);
  padding: 10px 22px; border-radius: var(--radius-sm);
  font-family: var(--font-data); font-size: 12px;
  text-decoration: none; letter-spacing: 0.05em; transition: border-color 0.2s, color 0.2s;
}
.btn-ghost:hover { border-color: var(--border-bright); color: var(--cyan); text-decoration: none; }

/* ── SECTIONS ── */
.section { padding: 48px 0; border-bottom: 1px solid var(--border-dim); }

.sec-label {
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.25em;
  text-transform: uppercase; color: var(--cyan); margin-bottom: 8px;
}

h2 {
  font-family: var(--font-display); font-size: 22px; font-weight: 700;
  color: var(--text-primary); margin-bottom: 24px;
  padding-bottom: 10px; border-bottom: 1px solid var(--border-card);
}

/* ── TOPOLOGY ── */
.topology-box {
  background: var(--bg-panel); border: 1px solid var(--border-card);
  border-radius: var(--radius-md); padding: 20px 24px; overflow-x: auto;
}
.topology-pre {
  font-family: var(--font-data); font-size: 12.5px; line-height: 1.65;
  color: var(--green); white-space: pre;
}

/* ── ZONES ── */
.zone-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px;
}
.zone-card {
  background: var(--bg-surface); border: 1px solid var(--border-card);
  border-top: 2px solid; border-radius: var(--radius-sm);
  padding: 16px 18px; transition: transform 0.18s;
}
.zone-card:hover { transform: translateY(-2px); }
.zone-card.green  { border-top-color: var(--green); }
.zone-card.blue   { border-top-color: var(--blue); }
.zone-card.amber  { border-top-color: var(--amber); }
.zone-card.purple { border-top-color: var(--purple); }

.zone-id   { font-family: var(--font-data); font-size: 10px; letter-spacing: 0.15em; color: var(--text-muted); margin-bottom: 4px; }
.zone-name { font-family: var(--font-display); font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.zone-detail { font-family: var(--font-data); font-size: 11px; color: var(--text-secondary); }

/* ── PHASES ── */
.phases { display: flex; flex-direction: column; }
.phase-row {
  display: grid; grid-template-columns: 48px 1fr; gap: 20px;
  padding: 24px 0; border-bottom: 1px dashed var(--border-dim);
}
.phase-row:last-child { border-bottom: none; }
.phase-num {
  font-family: var(--font-display); font-size: 32px; font-weight: 700;
  color: var(--border-card); line-height: 1; display: block; margin-top: 2px;
}
.phase-num.active { color: var(--cyan); }

.phase-header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
.phase-status-badge {
  font-family: var(--font-data); font-size: 9px; letter-spacing: 0.15em;
  text-transform: uppercase; padding: 2px 8px; border-radius: var(--radius-sm);
}
.status-active  { background: var(--green-dim); color: var(--green); border: 1px solid rgba(122,182,72,0.35); }
.status-next    { background: rgba(200,168,50,0.12); color: var(--cyan); border: 1px solid var(--border-card); }
.status-planned { background: var(--amber-dim); color: var(--amber); border: 1px solid rgba(212,132,26,0.35); }
.status-future  { background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-dim); }

.phase-title { font-family: var(--font-ui); font-size: 16px; font-weight: 600; color: var(--text-primary); }
.phase-desc  { font-size: 13px; color: var(--text-secondary); font-family: var(--font-thai); margin-bottom: 10px; line-height: 1.5; }

.sprint-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.sprint-chip {
  font-family: var(--font-data); font-size: 10px;
  background: var(--bg-surface); border: 1px solid var(--border-card);
  padding: 2px 8px; border-radius: var(--radius-sm); color: var(--text-muted);
}

/* ── STACK ── */
.stack-layers { display: flex; flex-direction: column; gap: 10px; }
.stack-layer { border: 1px solid var(--border-card); border-radius: var(--radius-sm); overflow: hidden; }
.layer-header {
  padding: 10px 16px; display: flex; align-items: center; gap: 12px;
  font-family: var(--font-data); font-size: 11px; font-weight: 600;
  letter-spacing: 0.12em; text-transform: uppercase;
}
.layer-num {
  width: 22px; height: 22px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700; flex-shrink: 0;
}
.layer-body { padding: 12px 16px; background: var(--bg-surface); }
.tech-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.tech-tag {
  font-family: var(--font-data); font-size: 11px;
  background: var(--bg-panel); border: 1px solid var(--border-card);
  padding: 4px 10px; border-radius: var(--radius-sm); color: var(--mil-tan);
}

.l1 .layer-header { background: rgba(122,182,72,0.08); color: var(--green); border-bottom: 1px solid rgba(122,182,72,0.2); }
.l1 .layer-num    { background: var(--green); color: #060f08; }
.l2 .layer-header { background: rgba(77,201,255,0.07); color: var(--blue); border-bottom: 1px solid rgba(77,201,255,0.18); }
.l2 .layer-num    { background: var(--blue); color: #050d12; }
.l3 .layer-header { background: rgba(200,168,50,0.09); color: var(--cyan); border-bottom: 1px solid rgba(200,168,50,0.25); }
.l3 .layer-num    { background: var(--cyan); color: #0e0e04; }
.l4 .layer-header { background: rgba(199,125,255,0.07); color: var(--purple); border-bottom: 1px solid rgba(199,125,255,0.18); }
.l4 .layer-num    { background: var(--purple); color: #110520; }

/* ── CTA ── */
.cta-section { border-bottom: none; }
.cta-box {
  background: var(--bg-panel); border: 1px solid var(--border-card);
  border-radius: var(--radius-md); padding: 40px 36px; text-align: center;
}
.cta-label {
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.2em;
  color: var(--cyan); margin-bottom: 14px;
}
.cta-h {
  font-family: var(--font-display); font-size: 26px; font-weight: 700;
  color: var(--text-primary); margin-bottom: 12px; border: none; padding: 0;
}
.cta-desc { color: var(--text-secondary); max-width: 400px; margin: 0 auto 24px; font-size: 14px; font-family: var(--font-thai); }

/* ── FOOTER ── */
.footer { border-top: 1px solid var(--border-card); padding: 22px 0; }
.footer-inner { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.footer-brand { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--text-primary); }
.footer-sep   { color: var(--border-card); }
.footer-nav   { display: flex; gap: 16px; flex: 1; }
.footer-nav-link {
  font-family: var(--font-data); font-size: 11px; color: var(--text-muted);
  text-decoration: none; transition: color 0.2s;
}
.footer-nav-link:hover, .footer-nav-link.router-link-active { color: var(--cyan); }
.footer-link  { font-family: var(--font-data); font-size: 11px; color: var(--cyan); text-decoration: none; }
.footer-link:hover { text-decoration: underline; }

/* ── RESPONSIVE ── */
@media (max-width: 900px) { .nav-links { display: none; } }
@media (max-width: 640px) {
  .site-nav { padding: 0 16px; }
  .wrap { padding: 0 16px; }
  h1 { font-size: 44px; }
  .hero { padding: 44px 0 36px; }
  .cta-box { padding: 28px 20px; }
  .phase-row { grid-template-columns: 40px 1fr; gap: 14px; }
  .phase-num { font-size: 26px; }
  .hero-meta { gap: 16px; }
  .footer-inner { flex-direction: column; align-items: flex-start; gap: 6px; }
}
</style>
