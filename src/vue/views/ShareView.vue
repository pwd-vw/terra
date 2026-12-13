<template>
  <div class="shell" v-if="!loading && device">
    <nav class="nav">
      <span class="nav-brand">◈ TERRA</span>
      <span class="nav-sub">Public Device Feed</span>
    </nav>

    <main class="main">
      <!-- Device header -->
      <div class="device-header">
        <div class="header-left">
          <div class="device-type-badge" :class="device.device_type">
            {{ deviceTypeLabel[device.device_type] ?? device.device_type }}
          </div>
          <h1 class="device-title">{{ device.name }}</h1>
          <p class="device-desc" v-if="device.description">{{ device.description }}</p>
        </div>
        <div class="header-right">
          <div class="status-badge" :class="isOnline ? 'online' : 'offline'">
            <span class="status-dot"></span>
            {{ isOnline ? 'Online' : 'Offline' }}
          </div>
          <div class="last-seen" v-if="device.last_seen">last seen {{ relativeTime(device.last_seen) }}</div>
        </div>
      </div>

      <!-- Metrics snapshot -->
      <div v-if="snapshotMetrics.length" class="metrics-panel">
        <div v-for="m in snapshotMetrics" :key="m.key" class="metric-card">
          <div class="metric-val">{{ m.value }}</div>
          <div class="metric-key">{{ m.key }}</div>
        </div>
      </div>

      <!-- Chart -->
      <section class="panel" v-if="telemetry.length">
        <div class="panel-header">
          <h2>Telemetry</h2>
          <div class="chart-controls">
            <select v-if="metricKeys.length" v-model="selectedMetric" class="metric-select">
              <option v-for="k in metricKeys" :key="k" :value="k">{{ k }}</option>
            </select>
            <span class="reading-count">{{ telemetry.length }} readings</span>
          </div>
        </div>
        <div class="share-image-row">
          <ShareImageBar :render="renderShareImage" :filename="safeFilename(device.name)" :title="`กราฟ ${device.name} บน TERRA`" />
        </div>

        <div v-if="chartPoints.length >= 2" class="chart-wrap">
          <svg viewBox="0 0 600 160" preserveAspectRatio="none" class="chart-svg">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#8ca050" stop-opacity=".3"/>
                <stop offset="100%" stop-color="#8ca050" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <polygon :points="areaPoints" fill="url(#chartGrad)" />
            <polyline :points="linePoints" fill="none" stroke="#8ca050" stroke-width="1.5" stroke-linejoin="round" />
            <text x="4" y="14" class="chart-label">{{ chartMax.toFixed(1) }}</text>
            <text x="4" y="155" class="chart-label">{{ chartMin.toFixed(1) }}</text>
          </svg>
          <div class="chart-x-labels">
            <span>{{ formatTime(chartPoints[0].time) }}</span>
            <span>{{ selectedMetric }}</span>
            <span>{{ formatTime(chartPoints[chartPoints.length - 1].time) }}</span>
          </div>
        </div>

        <!-- Stats -->
        <div v-if="chartPoints.length >= 2" class="stats-row">
          <div class="stat"><div class="stat-val">{{ chartMin.toFixed(2) }}</div><div class="stat-key">min</div></div>
          <div class="stat"><div class="stat-val">{{ chartMax.toFixed(2) }}</div><div class="stat-key">max</div></div>
          <div class="stat"><div class="stat-val">{{ chartAvg.toFixed(2) }}</div><div class="stat-key">avg</div></div>
          <div class="stat"><div class="stat-val">{{ chartPoints.length }}</div><div class="stat-key">readings</div></div>
        </div>

        <!-- Raw table -->
        <div class="tele-table-wrap">
          <table class="tele-table">
            <thead>
              <tr><th>Timestamp</th><th>Payload</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in telemetry" :key="row.id">
                <td class="mono">{{ formatTimestamp(row.received_at) }}</td>
                <td class="mono payload-cell">{{ row.payload }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div v-else class="empty-state">
        <div class="empty-icon">⬡</div>
        <p>ยังไม่มีข้อมูล telemetry</p>
      </div>

      <p class="powered-by">Powered by <strong>TERRA</strong> · Open Sensor Platform</p>
    </main>
  </div>

  <div v-else-if="notFound" class="error-screen">
    <span class="error-icon">⚠</span>
    <p>ไม่พบ share link นี้ หรืออาจถูกยกเลิกแล้ว</p>
  </div>

  <div v-else class="loading-screen"><span class="spinner">◈</span></div>
  <bs4u-footer></bs4u-footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import ShareImageBar from '../components/ShareImageBar.vue'
import { numericFields, renderDeviceImage, safeFilename } from '../lib/shareImage'

interface PublicDevice {
  id: string; name: string; device_type: string; description: string; last_seen: string | null
}

interface TelRow { id: number; payload: string; received_at: string }

const route = useRoute()
const token = route.params.token as string

const loading = ref(true)
const notFound = ref(false)
const device = ref<PublicDevice | null>(null)
const telemetry = ref<TelRow[]>([])
const selectedMetric = ref('')

const deviceTypeLabel: Record<string, string> = {
  esp32: 'ESP32', rpi: 'Raspberry Pi', arduino: 'Arduino', radxa: 'Radxa', generic: 'Generic',
}

const isOnline = computed(() => {
  if (!device.value?.last_seen) return false
  return Date.now() - new Date(device.value.last_seen).getTime() < 5 * 60 * 1000
})

function relativeTime(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', { hour12: false })
}

// Latest snapshot metrics
const snapshotMetrics = computed<{ key: string; value: string }[]>(() => {
  const latest = telemetry.value[0]
  if (!latest) return []
  try {
    const obj = JSON.parse(latest.payload) as Record<string, unknown>
    return Object.entries(obj)
      .filter(([, v]) => typeof v === 'number')
      .slice(0, 6)
      .map(([k, v]) => ({
        key: k,
        value: Number.isInteger(v as number) ? String(v) : (v as number).toFixed(2),
      }))
  } catch { return [] }
})

const metricKeys = computed<string[]>(() => {
  const keys = new Set<string>()
  for (const row of telemetry.value) {
    try {
      const d = JSON.parse(row.payload) as Record<string, unknown>
      Object.keys(d).forEach(k => { if (typeof d[k] === 'number') keys.add(k) })
    } catch { /* skip */ }
  }
  return [...keys]
})

watch(metricKeys, (keys) => {
  if (keys.length && !selectedMetric.value) selectedMetric.value = keys[0]
})

const chartPoints = computed<{ value: number; time: string }[]>(() => {
  if (!selectedMetric.value) return []
  return [...telemetry.value].reverse().flatMap(row => {
    try {
      const d = JSON.parse(row.payload) as Record<string, unknown>
      const v = d[selectedMetric.value]
      if (typeof v !== 'number') return []
      return [{ value: v, time: row.received_at }]
    } catch { return [] }
  })
})

const chartMin = computed(() => Math.min(...chartPoints.value.map(p => p.value)))
const chartMax = computed(() => Math.max(...chartPoints.value.map(p => p.value)))
const chartAvg = computed(() => chartPoints.value.reduce((s, p) => s + p.value, 0) / (chartPoints.value.length || 1))

const linePoints = computed(() => {
  const pts = chartPoints.value
  if (pts.length < 2) return ''
  const W = 600, H = 140, PAD = 10
  const min = chartMin.value, range = chartMax.value - min || 1
  return pts.map((p, i) => {
    const x = (i / (pts.length - 1)) * W
    const y = PAD + (H - PAD) - ((p.value - min) / range) * (H - PAD * 2)
    return `${x},${y}`
  }).join(' ')
})

const areaPoints = computed(() => linePoints.value ? `0,160 ${linePoints.value} 600,160` : '')

function renderShareImage(): Promise<Blob> {
  const d = device.value!
  return renderDeviceImage({
    name: d.name,
    type: deviceTypeLabel[d.device_type] ?? d.device_type,
    online: isOnline.value,
    latest: numericFields(telemetry.value[0]?.payload),
    metric: selectedMetric.value,
    points: chartPoints.value,
    range: 'ล่าสุด',
  })
}

onMounted(async () => {
  const res = await fetch(`/api/share/${token}`)
  if (!res.ok) { notFound.value = true; loading.value = false; return }
  const data = await res.json() as { device: PublicDevice; data: TelRow[] }
  device.value = data.device
  telemetry.value = data.data
  loading.value = false
})
</script>

<style scoped>
.share-image-row { padding: 12px 20px 0; }
*, *::before, *::after { box-sizing: border-box; }

.shell {
  min-height: 100vh;
  background: #0a0c08;
  color: #d4d9c8;
  font-family: 'Sarabun', system-ui, sans-serif;
}

.nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: .75rem 1.5rem;
  background: #111510;
  border-bottom: 1px solid #1e2a1a;
}

.nav-brand {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: 1.2rem; font-weight: 700; letter-spacing: .15em; color: #8ca050;
}

.nav-sub {
  font-family: 'JetBrains Mono', monospace;
  font-size: .75rem; color: #4a5a3a;
}

.main {
  max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
}

.device-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: 1rem; flex-wrap: wrap;
}

.header-left { display: flex; flex-direction: column; gap: .5rem; }
.header-right { display: flex; flex-direction: column; align-items: flex-end; gap: .5rem; }

.device-type-badge {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: .7rem; padding: .2rem .5rem; border-radius: 3px;
  text-transform: uppercase; letter-spacing: .05em;
}
.esp32, .generic { background: rgba(140,160,80,.15); color: #8ca050; border: 1px solid #4a5828; }
.rpi, .radxa { background: rgba(200,168,50,.1); color: #c8a832; border: 1px solid #6a5010; }
.arduino { background: rgba(100,150,200,.1); color: #6496c8; border: 1px solid #2a3c5a; }

.device-title {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: 1.8rem; font-weight: 700; margin: 0;
}

.device-desc { font-size: .9rem; color: #4a5a3a; margin: 0; }

.status-badge {
  display: flex; align-items: center; gap: .4rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: .75rem; padding: .3rem .7rem; border-radius: 20px; border: 1px solid;
}
.status-badge.online { color: #8ca050; border-color: #4a5828; background: rgba(140,160,80,.1); }
.status-badge.offline { color: #4a5a3a; border-color: #1e2a1a; background: transparent; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.status-badge.online .status-dot { box-shadow: 0 0 5px currentColor; }

.last-seen {
  font-family: 'JetBrains Mono', monospace;
  font-size: .7rem; color: #4a5a3a;
}

/* Metrics snapshot */
.metrics-panel {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: .75rem;
}

.metric-card {
  background: #111510; border: 1px solid #1e2a1a; border-radius: 6px;
  padding: .75rem 1rem; text-align: center;
}

.metric-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.3rem; font-weight: 700; color: #8ca050;
}

.metric-key { font-size: .75rem; color: #4a5a3a; margin-top: .25rem; }

/* Panel */
.panel {
  background: #111510; border: 1px solid #1e2a1a; border-radius: 8px;
  overflow: hidden;
}

.panel-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1rem 1.25rem; border-bottom: 1px solid #1e2a1a;
}

.panel-header h2 { margin: 0; font-size: 1rem; font-weight: 600; letter-spacing: .03em; }

.chart-controls { display: flex; align-items: center; gap: .75rem; }

.metric-select {
  background: #0a0c08; border: 1px solid #263320; color: #d4d9c8;
  border-radius: 4px; padding: .25rem .5rem; font-size: .82rem; outline: none;
}

.reading-count {
  font-family: 'JetBrains Mono', monospace;
  font-size: .72rem; color: #4a5a3a;
}

.chart-wrap { padding: 1.25rem 1.25rem 0; }

.chart-svg {
  width: 100%; height: 160px; display: block;
  background: #0a0c08; border: 1px solid #1e2a1a; border-radius: 5px;
}

.chart-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px; fill: #4a5a3a;
}

.chart-x-labels {
  display: flex; justify-content: space-between;
  font-family: 'JetBrains Mono', monospace;
  font-size: .7rem; color: #4a5a3a; padding: .25rem 0 1rem;
}

.stats-row {
  display: flex; gap: 1rem; padding: 0 1.25rem 1rem; flex-wrap: wrap;
}

.stat {
  background: #0a0c08; border: 1px solid #1e2a1a; border-radius: 5px;
  padding: .5rem .75rem; text-align: center; min-width: 70px;
}
.stat-val { font-family: 'JetBrains Mono', monospace; font-size: .9rem; color: #8ca050; }
.stat-key { font-size: .7rem; color: #4a5a3a; margin-top: .1rem; }

.tele-table-wrap {
  overflow-x: auto; border-top: 1px solid #1e2a1a; max-height: 320px; overflow-y: auto;
}

.tele-table {
  width: 100%; border-collapse: collapse;
  font-family: 'JetBrains Mono', monospace; font-size: .78rem;
}

.tele-table th {
  background: #0a0c08; padding: .5rem 1rem;
  text-align: left; color: #4a5a3a; font-weight: 600;
  position: sticky; top: 0; border-bottom: 1px solid #1e2a1a;
}

.tele-table td {
  padding: .4rem 1rem; border-bottom: 1px solid #0d1309; color: #8a9a78;
  vertical-align: top;
}

.tele-table tr:last-child td { border-bottom: none; }
.payload-cell { color: #4a5a3a; word-break: break-all; }

/* Empty / error */
.empty-state {
  text-align: center; padding: 3rem 1rem; color: #4a5a3a;
  display: flex; flex-direction: column; align-items: center; gap: 1rem;
}
.empty-icon { font-size: 2.5rem; color: #263320; }

.powered-by {
  text-align: center; font-size: .78rem; color: #263320; margin: 0;
}
.powered-by strong { color: #3d5c2e; }

.error-screen, .loading-screen {
  min-height: 100vh; background: #0a0c08;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 1rem; color: #4a5a3a; font-family: 'Sarabun', system-ui, sans-serif;
}

.error-icon { font-size: 2.5rem; color: #c8a832; }

.spinner {
  font-size: 2.5rem; color: #8ca050;
  animation: spin 1.5s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
