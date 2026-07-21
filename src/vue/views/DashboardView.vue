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
            <RouterLink to="/" class="nav-link"><span class="ng">◉</span>HOME</RouterLink>
            <a href="/blueprint" class="nav-link"><span class="ng">◧</span>BLUEPRINT</a>
            <RouterLink to="/dashboard" class="nav-link active"><span class="ng">▦</span>DASHBOARD</RouterLink>
            <RouterLink to="/blog" class="nav-link"><span class="ng">◎</span>BLOG</RouterLink>
            <a href="/lab" class="nav-link"><span class="ng">⊟</span>LAB</a>
          </div>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="nav-pwd">PWD VISION WORKS ⟶</a>
      </div>
    </nav>

    <!-- HEADER -->
    <header class="dash-header">
      <div class="wrap">
        <div class="header-row">
          <div>
            <div class="sec-label">SENSOR DASHBOARD</div>
            <h1>Farm Overview</h1>
            <p class="header-sub">ลำไย 120 ต้น · 4 โซน · ESP32 × 5 nodes</p>
          </div>
          <div class="status-summary">
            <div class="status-pill offline">
              <span class="dot"></span>
              AWAITING ESP32
            </div>
            <div class="summary-counts">
              <div class="count-item">
                <span class="count-num">0<span class="count-total">/6</span></span>
                <span class="count-label">ONLINE</span>
              </div>
              <div class="count-item">
                <span class="count-num amber">0</span>
                <span class="count-label">ALERTS</span>
              </div>
              <div class="count-item">
                <span class="count-num muted">—</span>
                <span class="count-label">LAST DATA</span>
              </div>
            </div>
          </div>
        </div>

        <!-- MOCKUP BANNER -->
        <div class="mockup-banner">
          <span class="mockup-icon">⬡</span>
          <span>
            <strong>MOCKUP MODE</strong> — ข้อมูลด้านล่างเป็นตัวอย่าง รอรับข้อมูลจริงจาก ESP32 nodes
            เมื่อ hardware พร้อมและ MQTT → Cloudflare Worker เชื่อมต่อสำเร็จ ค่าจะ update แบบ real-time
          </span>
        </div>
      </div>
    </header>

    <!-- SOIL NODES -->
    <section class="section wrap">
      <div class="sec-label">SOIL SENSORS</div>
      <h2>NODE-S · Soil Monitoring ×3</h2>
      <div class="node-grid">
        <div v-for="node in soilNodes" :key="node.id" class="node-card">
          <div class="node-head">
            <div class="node-id-block">
              <span class="node-id">{{ node.id }}</span>
              <span class="node-zone">{{ node.zone }}</span>
            </div>
            <div class="node-status mockup">MOCKUP</div>
          </div>
          <div class="node-location">{{ node.location }} · ต้น {{ node.trees }}</div>

          <div class="metrics">
            <div class="metric">
              <div class="metric-label">SOIL MOISTURE</div>
              <div class="metric-value green">{{ node.moisture }}<span class="unit">%</span></div>
              <div class="metric-bar">
                <div class="bar-fill green" :style="{ width: node.moisture + '%' }"></div>
              </div>
              <div class="metric-hint">{{ moistureLabel(node.moisture) }}</div>
            </div>
            <div class="metric">
              <div class="metric-label">SOIL TEMP</div>
              <div class="metric-value blue">{{ node.soilTemp }}<span class="unit">°C</span></div>
            </div>
            <div class="metric">
              <div class="metric-label">EC</div>
              <div class="metric-value amber">{{ node.ec }}<span class="unit">mS/cm</span></div>
            </div>
          </div>

          <div class="node-footer">
            <span class="footer-tag">Solar</span>
            <span class="footer-tag">WiFi</span>
            <span class="last-seen">Last seen: <em>—</em></span>
          </div>
        </div>
      </div>
    </section>

    <!-- WEATHER NODE -->
    <section class="section wrap">
      <div class="sec-label">WEATHER STATION</div>
      <h2>NODE-W · Environment Monitoring</h2>
      <div class="weather-card">
        <div class="node-head">
          <div class="node-id-block">
            <span class="node-id">NODE-W-01</span>
            <span class="node-zone">ศูนย์กลางแปลง</span>
          </div>
          <div class="node-status mockup">MOCKUP</div>
        </div>

        <div class="weather-grid">
          <div v-for="w in weatherMetrics" :key="w.label" class="weather-metric">
            <div class="w-icon">{{ w.icon }}</div>
            <div class="w-value" :class="w.color">{{ w.value }}<span class="unit">{{ w.unit }}</span></div>
            <div class="w-label">{{ w.label }}</div>
          </div>
        </div>

        <div class="node-footer">
          <span class="footer-tag">DHT22</span>
          <span class="footer-tag">Rain Gauge</span>
          <span class="footer-tag">Anemometer</span>
          <span class="last-seen">Last seen: <em>—</em></span>
        </div>
      </div>
    </section>

    <!-- PUMP & VALVE -->
    <section class="section wrap">
      <div class="sec-label">IRRIGATION CONTROL</div>
      <h2>NODE-P · Pump + NODE-V · Valve Controller</h2>
      <div class="control-grid">

        <!-- PUMP -->
        <div class="node-card">
          <div class="node-head">
            <div class="node-id-block">
              <span class="node-id">NODE-P-01</span>
              <span class="node-zone">ปั๊มน้ำหลัก</span>
            </div>
            <div class="node-status mockup">MOCKUP</div>
          </div>

          <div class="pump-status">
            <div class="relay-indicator off">
              <span class="relay-dot"></span>
              <span class="relay-label">PUMP OFF</span>
            </div>
            <div class="relay-hint">SSR Relay · สถานะรอ ESP32</div>
          </div>

          <div class="metrics">
            <div class="metric">
              <div class="metric-label">FLOW RATE</div>
              <div class="metric-value muted">—<span class="unit">L/min</span></div>
            </div>
            <div class="metric">
              <div class="metric-label">TOTAL TODAY</div>
              <div class="metric-value muted">—<span class="unit">L</span></div>
            </div>
            <div class="metric">
              <div class="metric-label">PRESSURE</div>
              <div class="metric-value muted">—<span class="unit">bar</span></div>
            </div>
          </div>

          <div class="node-footer">
            <span class="footer-tag">SSR Relay</span>
            <span class="footer-tag">Flow Meter</span>
            <span class="last-seen">Last seen: <em>—</em></span>
          </div>
        </div>

        <!-- VALVE -->
        <div class="node-card">
          <div class="node-head">
            <div class="node-id-block">
              <span class="node-id">NODE-V-01</span>
              <span class="node-zone">Valve Controller 4-zone</span>
            </div>
            <div class="node-status mockup">MOCKUP</div>
          </div>

          <div class="zone-valves">
            <div v-for="valve in valves" :key="valve.zone" class="valve-row">
              <div class="valve-zone">
                <span class="vz-dot" :class="valve.color"></span>
                {{ valve.zone }}
              </div>
              <div class="valve-name">{{ valve.name }}</div>
              <div class="valve-status" :class="valve.state === 'CLOSED' ? 'closed' : 'open'">
                {{ valve.state }}
              </div>
              <div class="valve-runtime">{{ valve.runtime }}</div>
            </div>
          </div>

          <div class="node-footer">
            <span class="footer-tag">4× Solenoid</span>
            <span class="footer-tag">I2C Expander</span>
            <span class="last-seen">Last seen: <em>—</em></span>
          </div>
        </div>
      </div>
    </section>

    <!-- API STATUS -->
    <section class="section wrap">
      <div class="sec-label">SYSTEM</div>
      <h2>API + Worker Status</h2>
      <div class="api-grid">
        <div v-for="ep in apiEndpoints" :key="ep.path" class="api-row">
          <span class="api-method" :class="ep.method.toLowerCase()">{{ ep.method }}</span>
          <span class="api-path">{{ ep.path }}</span>
          <span class="api-desc">{{ ep.desc }}</span>
          <span class="api-badge" :class="ep.status">{{ ep.statusLabel }}</span>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="wrap footer-inner">
        <span class="footer-brand">TERRA v0.1</span>
        <span class="footer-sep">·</span>
        <div class="footer-nav">
          <RouterLink to="/"          class="footer-nav-link">Home</RouterLink>
          <RouterLink to="/blog"      class="footer-nav-link">Build Log</RouterLink>
          <a href="/blueprint"        class="footer-nav-link">Blueprint</a>
          <a href="/lab"              class="footer-nav-link">Lab</a>
          <a href="/api/v1/status"    class="footer-nav-link">API Status</a>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="footer-link">pwdvisionworks.com</a>
      </div>
    </footer>

  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'


function moistureLabel(v: number): string {
  if (v < 30) return 'DRY — ควรรดน้ำ'
  if (v < 60) return 'OPTIMAL'
  return 'WET — อิ่มน้ำ'
}

const soilNodes = [
  { id: 'NODE-S-01', zone: 'ZONE 01', location: 'ทิศเหนือ',     trees: '1–30',   moisture: 42, soilTemp: 28.4, ec: 1.2 },
  { id: 'NODE-S-02', zone: 'ZONE 02', location: 'ทิศตะวันออก',  trees: '31–60',  moisture: 55, soilTemp: 27.8, ec: 0.9 },
  { id: 'NODE-S-03', zone: 'ZONE 03', location: 'ทิศใต้',       trees: '61–90',  moisture: 28, soilTemp: 29.1, ec: 1.5 },
]

const weatherMetrics = [
  { icon: '🌡', label: 'AIR TEMP',   value: '32.5', unit: '°C',   color: 'amber' },
  { icon: '💧', label: 'HUMIDITY',   value: '68',   unit: '%',    color: 'blue'  },
  { icon: '🌧', label: 'RAIN TODAY', value: '0.0',  unit: 'mm',   color: 'blue'  },
  { icon: '💨', label: 'WIND',       value: '12',   unit: 'km/h', color: 'green' },
  { icon: '🌤', label: 'UV INDEX',   value: '7',    unit: '',     color: 'amber' },
  { icon: '📊', label: 'PRESSURE',   value: '1013', unit: 'hPa',  color: 'muted' },
]

const valves = [
  { zone: 'Z01', name: 'ทิศเหนือ',     state: 'CLOSED', runtime: '—',     color: 'green'  },
  { zone: 'Z02', name: 'ทิศตะวันออก', state: 'CLOSED', runtime: '—',     color: 'blue'   },
  { zone: 'Z03', name: 'ทิศใต้',       state: 'CLOSED', runtime: '—',     color: 'amber'  },
  { zone: 'Z04', name: 'ทิศตะวันตก',  state: 'CLOSED', runtime: '—',     color: 'purple' },
]

const apiEndpoints = [
  { method: 'GET', path: '/api/v1/status',        desc: 'Worker health + version',    status: 'live',    statusLabel: 'LIVE' },
  { method: 'GET', path: '/api/v1/sensors',       desc: 'All sensor latest readings', status: 'planned', statusLabel: 'PLANNED' },
  { method: 'GET', path: '/api/v1/sensors/:id',   desc: 'Single node history',        status: 'planned', statusLabel: 'PLANNED' },
  { method: 'POST', path: '/api/v1/ingest',       desc: 'ESP32 data ingestion',       status: 'planned', statusLabel: 'PLANNED' },
  { method: 'GET', path: '/api/v1/irrigation',    desc: 'Pump + valve state',         status: 'planned', statusLabel: 'PLANNED' },
  { method: 'POST', path: '/api/v1/irrigation',   desc: 'Trigger irrigation zone',    status: 'planned', statusLabel: 'PLANNED' },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Sarabun:wght@400;500;600;700&display=swap');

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
  --red:           #c23232;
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

  background: var(--bg-void);
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: 15px;
  line-height: 1.65;
  min-height: 100vh;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
a { color: var(--cyan); text-decoration: none; }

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
.nav-link:hover { color: var(--text-primary); background: var(--bg-hover); }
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
.nav-pwd:hover { background: rgba(200,168,50,0.08); }

/* ── HEADER ── */
.dash-header { padding: 44px 0 32px; border-bottom: 1px solid var(--border-card); }
.header-row {
  display: flex; align-items: flex-start;
  justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 20px;
}
h1 {
  font-family: var(--font-display); font-size: clamp(28px, 4vw, 40px);
  font-weight: 700; color: var(--text-primary);
  letter-spacing: 0.01em; line-height: 1.1; margin-bottom: 6px;
}
.header-sub { font-family: var(--font-data); font-size: 12px; color: var(--text-secondary); }
.status-summary { display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
.status-pill {
  display: flex; align-items: center; gap: 8px;
  font-family: var(--font-data); font-size: 11px; letter-spacing: 0.12em;
  padding: 6px 14px; border-radius: var(--radius-sm);
}
.status-pill.offline { background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-card); }
.status-pill .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--text-muted); }
.summary-counts { display: flex; gap: 20px; }
.count-item { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.count-num { font-family: var(--font-data); font-size: 22px; font-weight: 700; color: var(--text-muted); line-height: 1; }
.count-num.amber { color: var(--amber); }
.count-num.muted { color: var(--text-muted); }
.count-total { font-size: 14px; color: var(--text-muted); }
.count-label { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.15em; color: var(--text-muted); }

/* ── MOCKUP BANNER ── */
.mockup-banner {
  display: flex; align-items: flex-start; gap: 12px;
  background: var(--amber-dim); border: 1px solid rgba(212,132,26,0.35);
  border-left: 3px solid var(--amber); border-radius: var(--radius-sm);
  padding: 12px 16px; font-family: var(--font-data); font-size: 11.5px;
  color: rgba(212,132,26,0.85); line-height: 1.55;
}
.mockup-icon { font-size: 16px; flex-shrink: 0; margin-top: 1px; }
.mockup-banner strong { color: var(--amber); }

/* ── SECTIONS ── */
.section { padding: 40px 0; border-bottom: 1px solid var(--border-dim); }
.sec-label {
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.25em;
  text-transform: uppercase; color: var(--cyan); margin-bottom: 8px;
}
h2 {
  font-family: var(--font-display); font-size: 20px; font-weight: 700;
  color: var(--text-primary); margin-bottom: 20px;
  padding-bottom: 10px; border-bottom: 1px solid var(--border-card);
}

/* ── NODE CARD ── */
.node-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.node-card {
  background: var(--bg-panel); border: 1px solid var(--border-card);
  border-radius: var(--radius-md); padding: 18px 20px;
  display: flex; flex-direction: column; gap: 14px;
}
.node-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.node-id-block { display: flex; flex-direction: column; gap: 3px; }
.node-id { font-family: var(--font-data); font-size: 13px; font-weight: 700; color: var(--text-primary); letter-spacing: 0.05em; }
.node-zone {
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.12em;
  color: var(--green); background: var(--green-dim);
  border: 1px solid rgba(122,182,72,0.35);
  padding: 2px 8px; border-radius: var(--radius-sm); display: inline-block; width: fit-content;
}
.node-status { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.15em; padding: 3px 9px; border-radius: var(--radius-sm); flex-shrink: 0; }
.node-status.mockup { background: var(--amber-dim); color: var(--amber); border: 1px solid rgba(212,132,26,0.35); }
.node-status.online { background: var(--green-dim); color: var(--green); border: 1px solid rgba(122,182,72,0.35); }
.node-location { font-family: var(--font-data); font-size: 11px; color: var(--text-secondary); }

/* ── METRICS ── */
.metrics { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; }
.metric { display: flex; flex-direction: column; gap: 4px; }
.metric-label { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.15em; color: var(--text-muted); text-transform: uppercase; }
.metric-value { font-family: var(--font-data); font-size: 22px; font-weight: 700; line-height: 1.1; }
.metric-value.green { color: var(--green); }
.metric-value.blue  { color: var(--blue); }
.metric-value.amber { color: var(--amber); }
.metric-value.muted { color: var(--text-muted); }
.unit { font-size: 11px; font-weight: 400; margin-left: 2px; opacity: 0.65; }
.metric-bar { height: 4px; background: var(--bg-surface); border-radius: 2px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
.bar-fill.green { background: var(--green); }
.metric-hint { font-family: var(--font-data); font-size: 9px; color: var(--text-muted); }

/* ── NODE FOOTER ── */
.node-footer { display: flex; align-items: center; gap: 8px; padding-top: 10px; border-top: 1px solid var(--border-dim); flex-wrap: wrap; }
.footer-tag { font-family: var(--font-data); font-size: 10px; background: var(--bg-surface); border: 1px solid var(--border-card); padding: 2px 8px; border-radius: var(--radius-sm); color: var(--text-muted); }
.last-seen { font-family: var(--font-data); font-size: 10px; color: var(--text-muted); margin-left: auto; }
.last-seen em { font-style: normal; color: var(--text-muted); }

/* ── WEATHER ── */
.weather-card { background: var(--bg-panel); border: 1px solid var(--border-card); border-radius: var(--radius-md); padding: 18px 20px; display: flex; flex-direction: column; gap: 18px; }
.weather-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; }
.weather-metric { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 12px 14px; background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); }
.w-icon { font-size: 18px; margin-bottom: 4px; }
.w-value { font-family: var(--font-data); font-size: 20px; font-weight: 700; line-height: 1; }
.w-value.green { color: var(--green); }
.w-value.blue  { color: var(--blue); }
.w-value.amber { color: var(--amber); }
.w-value.muted { color: var(--text-muted); }
.w-label { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.14em; color: var(--text-muted); text-transform: uppercase; }

/* ── PUMP / VALVE ── */
.control-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
.pump-status { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); }
.relay-indicator { display: flex; align-items: center; gap: 10px; }
.relay-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.relay-indicator.off .relay-dot { background: var(--text-muted); }
.relay-indicator.on  .relay-dot { background: var(--green); box-shadow: 0 0 8px rgba(122,182,72,0.6); }
.relay-label { font-family: var(--font-data); font-size: 13px; font-weight: 700; color: var(--text-muted); }
.relay-indicator.on .relay-label { color: var(--green); }
.relay-hint { font-family: var(--font-data); font-size: 10px; color: var(--text-muted); }

.zone-valves { display: flex; flex-direction: column; gap: 8px; }
.valve-row { display: grid; grid-template-columns: 36px 1fr auto auto; align-items: center; gap: 10px; padding: 9px 12px; background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); }
.valve-zone { display: flex; align-items: center; gap: 6px; font-family: var(--font-data); font-size: 10px; font-weight: 700; color: var(--text-secondary); }
.vz-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.vz-dot.green  { background: var(--green); }
.vz-dot.blue   { background: var(--blue); }
.vz-dot.amber  { background: var(--amber); }
.vz-dot.purple { background: var(--purple); }
.valve-name { font-family: var(--font-thai); font-size: 13px; color: var(--text-primary); }
.valve-status { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.12em; padding: 2px 8px; border-radius: var(--radius-sm); }
.valve-status.closed { background: var(--bg-panel); color: var(--text-muted); border: 1px solid var(--border-card); }
.valve-status.open   { background: var(--green-dim); color: var(--green); border: 1px solid rgba(122,182,72,0.35); }
.valve-runtime { font-family: var(--font-data); font-size: 11px; color: var(--text-muted); min-width: 28px; text-align: right; }

/* ── API ── */
.api-grid { background: var(--bg-panel); border: 1px solid var(--border-card); border-radius: var(--radius-md); overflow: hidden; }
.api-row { display: grid; grid-template-columns: 56px 260px 1fr 80px; gap: 16px; align-items: center; padding: 10px 16px; border-bottom: 1px solid var(--border-dim); transition: background 0.15s; }
.api-row:last-child { border-bottom: none; }
.api-row:hover { background: var(--bg-surface); }
.api-method { font-family: var(--font-data); font-size: 10px; font-weight: 700; letter-spacing: 0.08em; padding: 2px 6px; border-radius: var(--radius-sm); text-align: center; }
.api-method.get  { color: var(--green); background: var(--green-dim); border: 1px solid rgba(122,182,72,0.35); }
.api-method.post { color: var(--blue); background: rgba(77,201,255,0.08); border: 1px solid rgba(77,201,255,0.2); }
.api-path { font-family: var(--font-data); font-size: 12px; color: var(--text-primary); }
.api-desc { font-size: 12px; color: var(--text-secondary); }
.api-badge { font-family: var(--font-data); font-size: 9px; letter-spacing: 0.12em; padding: 2px 8px; border-radius: var(--radius-sm); text-align: center; }
.api-badge.live    { background: var(--green-dim); color: var(--green); border: 1px solid rgba(122,182,72,0.35); }
.api-badge.planned { background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-card); }

/* ── FOOTER ── */
.footer { border-top: 1px solid var(--border-card); padding: 22px 0; }
.footer-inner { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.footer-brand { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--text-primary); }
.footer-sep   { color: var(--border-card); }
.footer-nav   { display: flex; gap: 16px; flex: 1; }
.footer-nav-link { font-family: var(--font-data); font-size: 11px; color: var(--text-muted); text-decoration: none; transition: color 0.2s; }
.footer-nav-link:hover, .footer-nav-link.router-link-active { color: var(--cyan); }
.footer-link { font-family: var(--font-data); font-size: 11px; color: var(--cyan); text-decoration: none; }
.footer-link:hover { text-decoration: underline; }

/* ── RESPONSIVE ── */
@media (max-width: 900px) { .nav-links { display: none; } }
@media (max-width: 700px) {
  .site-nav { padding: 0 16px; }
  .wrap { padding: 0 16px; }
  .header-row { flex-direction: column; }
  .status-summary { align-items: flex-start; }
  .metrics { grid-template-columns: 1fr 1fr; }
  .api-row { grid-template-columns: 48px 1fr auto; }
  .api-desc { display: none; }
  .weather-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
