<template>
  <div class="shell" v-if="!loading">
    <!-- Nav -->
    <nav class="nav">
      <div class="nav-left">
        <RouterLink to="/dashboard" class="nav-back">← Dashboard</RouterLink>
        <span class="nav-sep">/</span>
        <span class="nav-device-name">{{ device.name }}</span>
      </div>
      <button class="btn-logout" @click="logout">Logout</button>
    </nav>

    <main class="main">
      <!-- Device header -->
      <div class="device-header">
        <div class="header-left">
          <div class="device-type-badge" :class="device.device_type">
            {{ deviceTypeLabel[device.device_type] ?? device.device_type }}
          </div>
          <h1 class="device-title" v-if="!editingName" @dblclick="startEditName">
            {{ device.name }}
            <button class="btn-icon" @click="startEditName" title="แก้ไขชื่อ">✎</button>
          </h1>
          <input
            v-else
            v-model="nameEdit"
            class="name-input"
            @blur="saveName"
            @keydown.enter="saveName"
            @keydown.escape="editingName = false"
            ref="nameInputRef"
          />
          <p class="device-desc" v-if="device.description">{{ device.description }}</p>
        </div>

        <div class="header-right">
          <!-- Status + Share row -->
          <div class="status-share-row">
            <div class="status-badge" :class="isOnline ? 'online' : 'offline'">
              <span class="status-dot"></span>
              {{ isOnline ? 'Online' : 'Offline' }}
            </div>
            <!-- Share controls -->
            <template v-if="shareToken">
              <button class="btn-share active" @click="copyShareUrl" :title="shareUrl">
                {{ copiedShare ? '✓ Copied' : '⎘ Share' }}
              </button>
              <button class="btn-revoke" @click="revokeShare">Revoke</button>
            </template>
            <button v-else class="btn-share" :disabled="generatingShare" @click="generateAndCopy">
              {{ generatingShare ? '…' : '↗ Share' }}
            </button>
          </div>
          <div class="last-seen" v-if="device.last_seen">last seen {{ relativeTime(device.last_seen) }}</div>
          <button class="btn-danger" @click="confirmDelete">ลบอุปกรณ์</button>
        </div>
      </div>

      <!-- ① Telemetry — main section -->
      <section class="panel">
        <div class="panel-header">
          <h2>Telemetry</h2>
          <div class="tele-controls">
            <div class="range-row">
              <button
                v-for="r in ranges"
                :key="r"
                class="range-btn"
                :class="{ active: selectedRange === r }"
                @click="selectedRange = r"
              >{{ r }}</button>
            </div>
            <select v-if="metricKeys.length" v-model="selectedMetric" class="metric-select">
              <option v-for="k in metricKeys" :key="k" :value="k">{{ k }}</option>
            </select>
            <button class="btn-ghost-sm" @click="loadTelemetry">⟳</button>
            <button class="btn-ghost-sm" @click="exportCsv" title="Download CSV">↓ CSV</button>
          </div>
        </div>
        <div v-if="telemetry.length" class="share-image-row">
          <ShareImageBar :render="renderShareImage" :filename="safeFilename(device.name)" :title="`กราฟ ${device.name} บน TERRA`" />
        </div>

        <div v-if="telemetry.length === 0" class="tele-empty">
          ยังไม่มีข้อมูลใน {{ selectedRange }} — ส่ง POST จากอุปกรณ์เพื่อดูกราฟ
        </div>

        <template v-else>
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
              <template v-for="rule in alertRulesForMetric" :key="rule.id">
                <line
                  :y1="thresholdY(rule.threshold)" :y2="thresholdY(rule.threshold)"
                  x1="0" x2="600"
                  stroke="#c84040" stroke-width="1" stroke-dasharray="4 3" opacity=".7"
                />
                <text x="4" :y="thresholdY(rule.threshold) - 3" class="chart-label" fill="#c84040">
                  {{ rule.operator }} {{ rule.threshold }}
                </text>
              </template>
              <text x="4" y="14" class="chart-label">{{ chartMax.toFixed(1) }}</text>
              <text x="4" y="155" class="chart-label">{{ chartMin.toFixed(1) }}</text>
            </svg>
            <div class="chart-x-labels">
              <span>{{ formatTime(chartPoints[0].time) }}</span>
              <span>{{ selectedMetric }}</span>
              <span>{{ formatTime(chartPoints[chartPoints.length - 1].time) }}</span>
            </div>
          </div>

          <div v-if="chartPoints.length >= 2" class="stats-row">
            <div class="stat"><div class="stat-val">{{ chartMin.toFixed(2) }}</div><div class="stat-key">min</div></div>
            <div class="stat"><div class="stat-val">{{ chartMax.toFixed(2) }}</div><div class="stat-key">max</div></div>
            <div class="stat"><div class="stat-val">{{ chartAvg.toFixed(2) }}</div><div class="stat-key">avg</div></div>
            <div class="stat"><div class="stat-val">{{ chartPoints.length }}</div><div class="stat-key">readings</div></div>
          </div>

          <div class="tele-table-wrap">
            <table class="tele-table">
              <thead><tr><th>Timestamp</th><th>Payload</th></tr></thead>
              <tbody>
                <tr v-for="row in telemetry" :key="row.id">
                  <td class="mono">{{ formatTimestamp(row.received_at) }}</td>
                  <td class="mono payload-cell">{{ row.payload }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </section>

      <!-- ② Alert Rules -->
      <section class="panel">
        <div class="panel-header"><h2>Alert Rules</h2></div>

        <div v-if="alertRules.length === 0 && !metricKeys.length" class="tele-empty">
          ส่งข้อมูลเซ็นเซอร์ก่อน แล้วค่อยตั้ง rule ที่นี่
        </div>
        <div v-else-if="alertRules.length === 0" class="tele-empty">ยังไม่มี rule — เพิ่มด้านล่าง</div>
        <div v-else class="rules-list">
          <div v-for="rule in alertRules" :key="rule.id" class="rule-row" :class="{ triggered: isRuleTriggered(rule) }">
            <span class="rule-badge" :class="isRuleTriggered(rule) ? 'alert' : 'ok'">
              {{ isRuleTriggered(rule) ? '▲' : '✓' }}
            </span>
            <span class="rule-field">{{ rule.field }}</span>
            <span class="rule-op">{{ rule.operator }}</span>
            <span class="rule-val">{{ rule.threshold }}</span>
            <span v-if="isRuleTriggered(rule)" class="rule-now">(now: {{ currentValue(rule.field) }})</span>
            <button class="btn-icon" style="margin-left:auto;color:#6a1818" @click="deleteAlertRule(rule.id)">✕</button>
          </div>
        </div>
        <div class="rule-form">
          <input v-model="alertForm.field" class="field-sm" placeholder="field" list="metric-keys-list" />
          <datalist id="metric-keys-list">
            <option v-for="k in metricKeys" :key="k" :value="k" />
          </datalist>
          <select v-model="alertForm.operator" class="field-sm op-select">
            <option>&gt;</option><option>&lt;</option><option>&gt;=</option><option>&lt;=</option>
          </select>
          <input v-model.number="alertForm.threshold" type="number" step="any" class="field-sm" placeholder="threshold" />
          <button class="btn-primary-sm" :disabled="addingRule || !alertForm.field.trim()" @click="addAlertRule">
            {{ addingRule ? '…' : '+ Add' }}
          </button>
        </div>
      </section>

      <!-- ③ Config (collapsed by default) -->
      <section class="panel">
        <div class="panel-header panel-toggle" @click="showConfig = !showConfig">
          <h2>⚙ Config</h2>
          <span class="collapse-arrow" :class="{ open: showConfig }">›</span>
        </div>

        <template v-if="showConfig">
          <!-- API Key -->
          <div class="config-sub-header">
            <span>API Key</span>
            <button class="btn-ghost-sm" @click="regenKey" :disabled="regening">
              {{ regening ? '…' : '⟳ Regenerate' }}
            </button>
          </div>
          <div class="api-key-row">
            <code class="api-key-val">{{ showKey ? device.api_key : maskKey(device.api_key) }}</code>
            <button class="btn-icon" @click="showKey = !showKey" :title="showKey ? 'ซ่อน' : 'แสดง'">
              {{ showKey ? '●' : '◌' }}
            </button>
            <button class="btn-icon" @click="copyKey" title="คัดลอก">{{ copied ? '✓' : '⎘' }}</button>
          </div>
          <p class="key-hint">
            Header: <code>X-API-Key: {{ device.api_key.slice(0, 8) }}…</code>
            → POST <code>/api/ingest</code>
          </p>

          <!-- Setup Guide -->
          <div class="config-sub-header">
            <span>Setup Guide</span>
            <div class="tab-row-inline">
              <button
                v-for="tab in setupTabs"
                :key="tab.id"
                class="tab-btn"
                :class="{ active: activeTab === tab.id }"
                @click.stop="activeTab = tab.id"
              >{{ tab.label }}</button>
            </div>
          </div>
          <div v-if="activeTab === 'esp32'" class="code-block">
            <pre>{{ esp32Code }}</pre>
            <button class="btn-copy-code" @click="copyCode(esp32Code)">Copy</button>
          </div>
          <div v-else-if="activeTab === 'rpi'" class="code-block">
            <pre>{{ rpiCode }}</pre>
            <button class="btn-copy-code" @click="copyCode(rpiCode)">Copy</button>
          </div>
          <div v-else class="code-block">
            <pre>{{ curlCode }}</pre>
            <button class="btn-copy-code" @click="copyCode(curlCode)">Copy</button>
          </div>
        </template>
      </section>
    </main>
  </div>

  <div v-else class="loading-screen"><span class="spinner">◈</span></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ShareImageBar from '../components/ShareImageBar.vue'
import { numericFields, renderDeviceImage, safeFilename } from '../lib/shareImage'

interface DeviceDetail {
  id: string; name: string; device_type: string; api_key: string
  description: string; last_seen: string | null; created_at: string
  share_token: string | null
}

interface TelRow { id: number; payload: string; received_at: string }

interface AlertRule {
  id: string; field: string; operator: string; threshold: number; created_at: string
}

const route = useRoute()
const router = useRouter()
const deviceId = route.params.id as string

const loading = ref(true)
const device = ref<DeviceDetail>({ id: '', name: '', device_type: 'generic', api_key: '', description: '', last_seen: null, created_at: '', share_token: null })
const telemetry = ref<TelRow[]>([])
const alertRules = ref<AlertRule[]>([])
const alertForm = ref({ field: '', operator: '>', threshold: 0 })
const addingRule = ref(false)
const shareToken = ref<string | null>(null)
const generatingShare = ref(false)
const copiedShare = ref(false)
const showConfig = ref(false)

const selectedMetric = ref('')
const selectedRange = ref('24h')
const ranges = ['1h', '6h', '24h', '7d']
const activeTab = ref('esp32')
const showKey = ref(false)
const copied = ref(false)
const regening = ref(false)
const editingName = ref(false)
const nameEdit = ref('')
const nameInputRef = ref<HTMLInputElement | null>(null)
let pollTimer: ReturnType<typeof setInterval>

const setupTabs = [
  { id: 'esp32', label: 'ESP32' },
  { id: 'rpi', label: 'RPi / Radxa' },
  { id: 'curl', label: 'curl' },
]

const deviceTypeLabel: Record<string, string> = {
  esp32: 'ESP32', rpi: 'Raspberry Pi', arduino: 'Arduino', radxa: 'Radxa', generic: 'Generic',
}

const isOnline = computed(() => {
  if (!device.value.last_seen) return false
  return Date.now() - new Date(device.value.last_seen).getTime() < 5 * 60 * 1000
})

const shareUrl = computed(() =>
  shareToken.value ? `${window.location.origin}/share/${shareToken.value}` : ''
)

// ── Alert helpers ─────────────────────────────────────────────────────────────
const lastPayloadObj = computed<Record<string, unknown>>(() => {
  const latest = telemetry.value[0]
  if (!latest) return {}
  try { return JSON.parse(latest.payload) as Record<string, unknown> } catch { return {} }
})

function currentValue(field: string): string {
  const v = lastPayloadObj.value[field]
  return v !== undefined ? String(v) : '—'
}

function isRuleTriggered(rule: AlertRule): boolean {
  const val = lastPayloadObj.value[rule.field]
  if (typeof val !== 'number') return false
  if (rule.operator === '>' && val > rule.threshold) return true
  if (rule.operator === '<' && val < rule.threshold) return true
  if (rule.operator === '>=' && val >= rule.threshold) return true
  if (rule.operator === '<=' && val <= rule.threshold) return true
  return false
}

const alertRulesForMetric = computed(() =>
  alertRules.value.filter(r => r.field === selectedMetric.value)
)

// ── Telemetry / chart ─────────────────────────────────────────────────────────
const metricKeys = computed<string[]>(() => {
  const keys = new Set<string>()
  for (const row of telemetry.value) {
    try {
      const data = JSON.parse(row.payload) as Record<string, unknown>
      Object.keys(data).forEach(k => { if (typeof data[k] === 'number') keys.add(k) })
    } catch { /* skip */ }
  }
  return [...keys]
})

watch(metricKeys, (keys) => {
  if (keys.length && !selectedMetric.value) selectedMetric.value = keys[0]
})

watch(selectedRange, () => loadTelemetry())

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

// ภาพสำหรับแชร์ผลงาน — ไม่ใส่ API key
function renderShareImage(): Promise<Blob> {
  return renderDeviceImage({
    name: device.value.name,
    type: deviceTypeLabel[device.value.device_type] ?? device.value.device_type,
    online: isOnline.value,
    latest: numericFields(telemetry.value[0]?.payload),
    metric: selectedMetric.value,
    points: chartPoints.value,
    range: selectedRange.value,
  })
}

function thresholdY(threshold: number): number {
  const min = chartMin.value, range = chartMax.value - min || 1
  const PAD = 10, H = 140
  return Math.max(PAD, Math.min(160 - PAD, PAD + (H - PAD) - ((threshold - min) / range) * (H - PAD * 2)))
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', { hour12: false })
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function relativeTime(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function maskKey(key: string): string {
  return key.slice(0, 8) + '••••••••••••••••••••••••'
}

async function copyKey() {
  await navigator.clipboard.writeText(device.value.api_key)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

async function copyCode(code: string) {
  await navigator.clipboard.writeText(code)
}

async function copyShareUrl() {
  await navigator.clipboard.writeText(shareUrl.value)
  copiedShare.value = true
  setTimeout(() => { copiedShare.value = false }, 2000)
}

// ── Device actions ────────────────────────────────────────────────────────────
async function regenKey() {
  if (!confirm('Regenerate API key? อุปกรณ์ที่ใช้ key เดิมจะหยุดทำงานทันที')) return
  regening.value = true
  const res = await fetch(`/api/devices/${deviceId}/regen-key`, { method: 'POST' })
  if (res.ok) {
    const d = await res.json() as { api_key: string }
    device.value.api_key = d.api_key
  }
  regening.value = false
}

function startEditName() {
  nameEdit.value = device.value.name
  editingName.value = true
  nextTick(() => nameInputRef.value?.focus())
}

async function saveName() {
  editingName.value = false
  if (!nameEdit.value.trim() || nameEdit.value === device.value.name) return
  const res = await fetch(`/api/devices/${deviceId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nameEdit.value.trim(), device_type: device.value.device_type, description: device.value.description }),
  })
  if (res.ok) device.value.name = nameEdit.value.trim()
}

async function confirmDelete() {
  if (!confirm(`ลบ "${device.value.name}"? ข้อมูล telemetry ทั้งหมดจะหายถาวร`)) return
  await fetch(`/api/devices/${deviceId}`, { method: 'DELETE' })
  router.replace('/dashboard')
}

// ── Data loaders ──────────────────────────────────────────────────────────────
async function loadDevice() {
  const res = await fetch(`/api/devices/${deviceId}`)
  if (!res.ok) { router.replace('/dashboard'); return }
  const d = await res.json() as DeviceDetail
  device.value = d
  shareToken.value = d.share_token
}

async function loadTelemetry() {
  const res = await fetch(`/api/devices/${deviceId}/telemetry?since=${selectedRange.value}&limit=200`)
  if (res.ok) {
    const d = await res.json() as { data: TelRow[] }
    telemetry.value = d.data
  }
}

async function loadAlertRules() {
  const res = await fetch(`/api/devices/${deviceId}/alert-rules`)
  if (res.ok) alertRules.value = await res.json() as AlertRule[]
}

// ── Alert rule actions ────────────────────────────────────────────────────────
async function addAlertRule() {
  if (!alertForm.value.field.trim()) return
  addingRule.value = true
  const res = await fetch(`/api/devices/${deviceId}/alert-rules`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ field: alertForm.value.field, operator: alertForm.value.operator, threshold: alertForm.value.threshold }),
  })
  if (res.ok) {
    alertRules.value.push(await res.json() as AlertRule)
    alertForm.value = { field: '', operator: '>', threshold: 0 }
  }
  addingRule.value = false
}

async function deleteAlertRule(id: string) {
  await fetch(`/api/devices/${deviceId}/alert-rules/${id}`, { method: 'DELETE' })
  alertRules.value = alertRules.value.filter(r => r.id !== id)
}

// ── Share actions ─────────────────────────────────────────────────────────────
async function generateAndCopy() {
  generatingShare.value = true
  const res = await fetch(`/api/devices/${deviceId}/share`, { method: 'POST' })
  if (res.ok) {
    const d = await res.json() as { share_token: string }
    shareToken.value = d.share_token
    await navigator.clipboard.writeText(`${window.location.origin}/share/${d.share_token}`)
    copiedShare.value = true
    setTimeout(() => { copiedShare.value = false }, 3000)
  }
  generatingShare.value = false
}

async function revokeShare() {
  if (!confirm('ยกเลิก share link? URL เก่าจะหมดอายุทันที')) return
  await fetch(`/api/devices/${deviceId}/share`, { method: 'DELETE' })
  shareToken.value = null
}

// ── Export ────────────────────────────────────────────────────────────────────
function exportCsv() {
  const a = document.createElement('a')
  a.href = `/api/devices/${deviceId}/export?format=csv&since=${selectedRange.value}`
  a.download = `terra-${deviceId.slice(0, 8)}.csv`
  a.click()
}

// ── Auth ──────────────────────────────────────────────────────────────────────
async function logout() {
  await fetch('https://auth.bs4u-tech.com/logout', { method: 'POST', credentials: 'include' })
  window.location.href = 'https://www.bs4u-tech.com'
}

// ── Setup code templates ──────────────────────────────────────────────────────
const esp32Code = computed(() => `// PlatformIO / Arduino — ESP32
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_SSID";
const char* WIFI_PASS = "YOUR_PASSWORD";
const char* API_KEY   = "${device.value.api_key}";
const char* ENDPOINT  = "https://terra.bs4u-tech.com/api/ingest";

void sendTelemetry(float temp, float humidity) {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  http.begin(ENDPOINT);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", API_KEY);

  StaticJsonDocument<256> doc;
  doc["temp"]     = temp;
  doc["humidity"] = humidity;
  doc["uptime_s"] = millis() / 1000;

  String body;
  serializeJson(doc, body);
  int code = http.POST(body);
  Serial.printf("[ingest] HTTP %d\\n", code);
  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void loop() {
  float temp = 28.5;      // ← ใส่ sensor อ่านจริง
  float humidity = 65.0;  // ← ใส่ sensor อ่านจริง
  sendTelemetry(temp, humidity);
  delay(30000);  // ส่งทุก 30 วินาที
}`)

const rpiCode = computed(() => `#!/usr/bin/env python3
# Raspberry Pi / Radxa — Python 3
import requests, time

API_KEY  = "${device.value.api_key}"
ENDPOINT = "https://terra.bs4u-tech.com/api/ingest"
HEADERS  = {"Content-Type": "application/json", "X-API-Key": API_KEY}

def send(payload: dict) -> None:
    try:
        r = requests.post(ENDPOINT, json=payload, headers=HEADERS, timeout=10)
        print(f"[ingest] {r.status_code} {r.text}")
    except Exception as e:
        print(f"[ingest] error: {e}")

if __name__ == "__main__":
    while True:
        data = {
            "temp":     28.5,    # ← อ่านจาก sensor จริง
            "humidity": 65.0,
            "ts":       time.time(),
        }
        send(data)
        time.sleep(30)`)

const curlCode = computed(() => `# Generic — curl (ทดสอบได้ทันที)
curl -X POST https://terra.bs4u-tech.com/api/ingest \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${device.value.api_key}" \\
  -d '{"temp": 28.5, "humidity": 65, "battery": 3.8}'

# Response สำเร็จ:
# {"ok":true,"received_at":"2026-08-12T..."} `)

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(async () => {
  const authRes = await fetch('/api/me')
  if (!authRes.ok) { router.replace('/'); return }
  await Promise.all([loadDevice(), loadTelemetry(), loadAlertRules()])
  loading.value = false
  pollTimer = setInterval(async () => {
    await Promise.all([loadDevice(), loadTelemetry()])
  }, 30_000)
})

onUnmounted(() => clearInterval(pollTimer))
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
  background: #111510; border-bottom: 1px solid #1e2a1a;
  position: sticky; top: 0; z-index: 10;
}

.nav-left { display: flex; align-items: center; gap: .5rem; }

.nav-back { font-size: .85rem; color: #4a5a3a; text-decoration: none; transition: color .15s; }
.nav-back:hover { color: #8a9a78; }
.nav-sep { color: #1e2a1a; }
.nav-device-name { font-family: 'JetBrains Mono', monospace; font-size: .85rem; color: #8a9a78; }

.btn-logout {
  font-size: .8rem; color: #4a5a3a;
  padding: .25rem .6rem; border: 1px solid #1e2a1a; border-radius: 4px;
  background: none; cursor: pointer; transition: color .15s, border-color .15s;
}
.btn-logout:hover { color: #8a9a78; border-color: #263320; }

.main {
  max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
}

/* Device header */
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
  display: flex; align-items: center; gap: .5rem; cursor: default;
}

.name-input {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: 1.8rem; font-weight: 700;
  background: transparent; border: none;
  border-bottom: 2px solid #3d5c2e;
  color: #d4d9c8; outline: none; width: 100%; padding: 0;
}

.device-desc { font-size: .9rem; color: #4a5a3a; margin: 0; }

.btn-icon {
  background: none; border: none; color: #4a5a3a;
  cursor: pointer; font-size: 1rem; padding: .1rem .3rem;
  transition: color .15s;
}
.btn-icon:hover { color: #8ca050; }

/* Status + Share row */
.status-share-row {
  display: flex; align-items: center; gap: .5rem; flex-wrap: wrap;
}

.status-badge {
  display: flex; align-items: center; gap: .4rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: .75rem; padding: .3rem .7rem;
  border-radius: 20px; border: 1px solid;
}
.status-badge.online { color: #8ca050; border-color: #4a5828; background: rgba(140,160,80,.1); }
.status-badge.offline { color: #4a5a3a; border-color: #1e2a1a; background: transparent; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.status-badge.online .status-dot { box-shadow: 0 0 5px currentColor; }

/* Share button */
.btn-share {
  font-family: 'JetBrains Mono', monospace;
  font-size: .75rem; padding: .3rem .75rem;
  border-radius: 20px; border: 1px solid #263320;
  background: transparent; color: #8a9a78;
  cursor: pointer; transition: all .15s; white-space: nowrap;
}
.btn-share:hover:not(:disabled) { border-color: #3d5c2e; color: #8ca050; }
.btn-share:disabled { opacity: .5; cursor: not-allowed; }
.btn-share.active { border-color: #4a5828; color: #8ca050; background: rgba(140,160,80,.08); }

.btn-revoke {
  font-size: .72rem; color: #6a1818; background: none; border: none;
  cursor: pointer; padding: .1rem .3rem; text-decoration: underline;
  transition: color .15s;
}
.btn-revoke:hover { color: #c84040; }

.last-seen { font-family: 'JetBrains Mono', monospace; font-size: .7rem; color: #4a5a3a; }

.btn-danger {
  background: transparent; border: 1px solid #6a1818; color: #c84040;
  border-radius: 5px; padding: .35rem .75rem; font-size: .82rem; cursor: pointer;
  transition: background .15s;
}
.btn-danger:hover { background: rgba(200,64,64,.1); }

/* Panels */
.panel {
  background: #111510; border: 1px solid #1e2a1a; border-radius: 8px;
  overflow: hidden;
}

.panel-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1rem 1.25rem; border-bottom: 1px solid #1e2a1a;
  flex-wrap: wrap; gap: .5rem;
}

.panel-header h2 { margin: 0; font-size: 1rem; font-weight: 600; letter-spacing: .03em; }

.panel-toggle { cursor: pointer; user-select: none; }
.panel-toggle:hover h2 { color: #8ca050; }

.collapse-arrow {
  font-size: 1.2rem; color: #4a5a3a; line-height: 1;
  display: inline-block; transition: transform .2s;
}
.collapse-arrow.open { transform: rotate(90deg); }

.btn-ghost-sm {
  background: transparent; border: 1px solid #263320; color: #8a9a78;
  border-radius: 4px; padding: .25rem .6rem; font-size: .8rem; cursor: pointer;
  transition: border-color .15s;
}
.btn-ghost-sm:hover { border-color: #3d5c2e; }
.btn-ghost-sm:disabled { opacity: .5; cursor: not-allowed; }

/* Config sub-sections */
.config-sub-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: .75rem 1.25rem; gap: .5rem; flex-wrap: wrap;
  border-top: 1px solid #1e2a1a; background: #0d1309;
  font-size: .8rem; font-weight: 600; color: #4a5a3a; letter-spacing: .05em;
  text-transform: uppercase;
}

.tab-row-inline { display: flex; gap: 2px; }

.tab-btn {
  background: none; border: 1px solid #1e2a1a;
  color: #4a5a3a; padding: .25rem .65rem; font-size: .75rem; cursor: pointer;
  border-radius: 3px;
  transition: color .15s, background .15s, border-color .15s;
}
.tab-btn.active { color: #8ca050; background: rgba(140,160,80,.07); border-color: #4a5828; }
.tab-btn:not(.active):hover { color: #8a9a78; border-color: #263320; }

/* API Key */
.api-key-row {
  display: flex; align-items: center; gap: .5rem;
  padding: 1rem 1.25rem; background: #0a0c08;
}

.api-key-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: .82rem; color: #8ca050; flex: 1; word-break: break-all;
}

.key-hint {
  font-size: .8rem; color: #4a5a3a; margin: 0;
  padding: .6rem 1.25rem; border-top: 1px solid #0d1309;
}
.key-hint code { color: #8a9a78; }

.code-block { position: relative; background: #0a0c08; border-top: 1px solid #1e2a1a; }

.code-block pre {
  margin: 0; padding: 1.25rem;
  font-family: 'JetBrains Mono', monospace; font-size: .78rem;
  line-height: 1.6; color: #8a9a78; white-space: pre; overflow-x: auto;
}

.btn-copy-code {
  position: absolute; top: .75rem; right: .75rem;
  background: #161c13; border: 1px solid #263320; color: #8a9a78;
  border-radius: 4px; padding: .2rem .5rem; font-size: .75rem; cursor: pointer;
  transition: border-color .15s;
}
.btn-copy-code:hover { border-color: #3d5c2e; }

/* Telemetry controls */
.tele-controls { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }

.range-row { display: flex; gap: 2px; }

.range-btn {
  background: transparent; border: 1px solid #1e2a1a; color: #4a5a3a;
  border-radius: 3px; padding: .2rem .5rem; font-size: .75rem;
  font-family: 'JetBrains Mono', monospace; cursor: pointer; transition: all .15s;
}
.range-btn.active { background: rgba(140,160,80,.12); border-color: #4a5828; color: #8ca050; }
.range-btn:not(.active):hover { border-color: #263320; color: #8a9a78; }

.metric-select {
  background: #0a0c08; border: 1px solid #263320; color: #d4d9c8;
  border-radius: 4px; padding: .25rem .5rem; font-size: .82rem; outline: none;
}

.tele-empty {
  padding: 2.5rem 1.25rem; text-align: center; color: #4a5a3a; font-size: .9rem;
}

.chart-wrap { padding: 1.25rem 1.25rem 0; }

.chart-svg {
  width: 100%; height: 160px; display: block;
  background: #0a0c08; border: 1px solid #1e2a1a; border-radius: 5px;
}

.chart-label { font-family: 'JetBrains Mono', monospace; font-size: 11px; fill: #4a5a3a; }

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

/* Alert Rules */
.rules-list { padding: .75rem 1.25rem; display: flex; flex-direction: column; gap: .4rem; }

.rule-row {
  display: flex; align-items: center; gap: .6rem;
  padding: .4rem .75rem;
  background: #0d1309; border: 1px solid #1e2a1a; border-radius: 4px;
  font-family: 'JetBrains Mono', monospace; font-size: .8rem;
}
.rule-row.triggered { border-color: #6a1818; background: rgba(200,64,64,.05); }

.rule-badge { font-size: .65rem; padding: .1rem .35rem; border-radius: 3px; font-weight: 700; }
.rule-badge.ok { color: #4a5a3a; }
.rule-badge.alert { color: #c84040; animation: pulse 1.5s ease-in-out infinite; }

@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }

.rule-field { color: #8ca050; }
.rule-op { color: #4a5a3a; }
.rule-val { color: #d4d9c8; }
.rule-now { color: #c84040; font-size: .72rem; }

.rule-form {
  display: flex; align-items: center; gap: .5rem; flex-wrap: wrap;
  padding: .75rem 1.25rem; border-top: 1px solid #1e2a1a; background: #0a0c08;
}

.field-sm {
  background: #111510; border: 1px solid #263320; color: #d4d9c8;
  border-radius: 4px; padding: .3rem .5rem; font-size: .82rem;
  font-family: 'JetBrains Mono', monospace; outline: none; min-width: 0;
}
.field-sm:focus { border-color: #3d5c2e; }

.op-select { width: 60px; }

.btn-primary-sm {
  background: #8ca050; color: #0a0c08; border: none;
  border-radius: 4px; padding: .3rem .75rem; font-size: .82rem;
  font-weight: 700; cursor: pointer; white-space: nowrap; transition: opacity .15s;
}
.btn-primary-sm:hover:not(:disabled) { opacity: .85; }
.btn-primary-sm:disabled { opacity: .5; cursor: not-allowed; }

/* Loading */
.loading-screen {
  min-height: 100vh; background: #0a0c08;
  display: flex; align-items: center; justify-content: center;
}

.spinner { font-size: 2.5rem; color: #8ca050; animation: spin 1.5s linear infinite; }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
