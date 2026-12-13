<template>
  <div class="shell" v-if="!loading">
    <!-- Nav -->
    <nav class="nav">
      <span class="nav-brand">◈ TERRA</span>
      <div class="nav-apps">
        <a href="https://www.bs4u-tech.com" class="app-link">HOME</a>
        <span class="app-link app-link--active">TERRA</span>
        <a href="https://grow.bs4u-tech.com" class="app-link">GROW</a>
        <a href="https://iris.bs4u-tech.com" class="app-link">IRIS</a>
        <a href="https://catalog.bs4u-tech.com" class="app-link">Shop</a>
        <router-link v-if="isCmsAdmin" to="/admin" class="app-link">Admin</router-link>
      </div>
      <div class="nav-user">
        <img v-if="user.avatar_url" :src="user.avatar_url" class="avatar" alt="" />
        <a href="https://auth.bs4u-tech.com/profile" class="nav-profile-link">{{ user.name || user.email }}</a>
        <a v-if="user.role === 'super_admin'" href="https://auth.bs4u-tech.com/admin" class="nav-admin-link" target="_blank">Admin</a>
        <button class="btn-logout" @click="logout">Logout</button>
      </div>
    </nav>

    <main class="main">
      <!-- Header row -->
      <div class="section-header">
        <div>
          <h1 class="page-title">อุปกรณ์ของฉัน</h1>
          <p class="page-sub">{{ devices.length }} device{{ devices.length !== 1 ? 's' : '' }} · รีเฟรชทุก 30s</p>
        </div>
        <div class="header-actions">
          <ShareImageBar v-if="devices.length" :render="renderShareImage" :filename="safeFilename('dashboard')" title="แดชบอร์ด IoT ของฉันบน TERRA" />
          <button class="btn-primary" @click="showAddModal = true">+ เพิ่มอุปกรณ์</button>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="devices.length === 0" class="empty-state">
        <div class="empty-icon">⬡</div>
        <p>ยังไม่มีอุปกรณ์ — เพิ่มอุปกรณ์ตัวแรกเพื่อเริ่มรับข้อมูลเซ็นเซอร์</p>
        <button class="btn-primary" @click="showAddModal = true">+ เพิ่มอุปกรณ์</button>
      </div>

      <!-- Device grid -->
      <div v-else class="device-grid">
        <RouterLink
          v-for="d in devices"
          :key="d.id"
          :to="`/devices/${d.id}`"
          class="device-card"
        >
          <div class="card-top">
            <div class="device-type-badge" :class="d.device_type">{{ deviceTypeLabel[d.device_type] ?? d.device_type }}</div>
            <div class="card-indicators">
              <span v-if="alertStatus[d.id]" class="alert-badge" title="Alert threshold breached">▲</span>
              <div class="status-dot" :class="isOnline(d.last_seen) ? 'online' : 'offline'" :title="isOnline(d.last_seen) ? 'Online' : 'Offline'"></div>
            </div>
          </div>
          <div class="device-name">{{ d.name }}</div>
          <div class="device-desc" v-if="d.description">{{ d.description }}</div>
          <!-- Last telemetry snapshot -->
          <div v-if="parseMetrics(d.last_payload).length" class="metrics-row">
            <span v-for="m in parseMetrics(d.last_payload)" :key="m.key" class="metric-chip">
              <span class="metric-key">{{ m.key }}</span><span class="metric-val">{{ m.value }}</span>
            </span>
          </div>
          <div v-else-if="d.last_payload" class="metrics-raw">
            {{ d.last_payload.slice(0, 60) }}{{ d.last_payload.length > 60 ? '…' : '' }}
          </div>
          <div class="device-meta">
            <span v-if="d.last_seen">{{ relativeTime(d.last_seen) }}</span>
            <span v-else class="muted">ยังไม่มีข้อมูล</span>
          </div>
        </RouterLink>
      </div>
    </main>

    <!-- Add device modal -->
    <Teleport to="body">
      <div v-if="showAddModal" class="modal-backdrop" @click.self="showAddModal = false">
        <div class="modal">
          <div class="modal-header">
            <h2>เพิ่มอุปกรณ์ใหม่</h2>
            <button class="btn-close" @click="showAddModal = false">✕</button>
          </div>
          <div class="modal-body">
            <label class="field-label">ชื่ออุปกรณ์ <span class="req">*</span></label>
            <input v-model="form.name" class="field-input" placeholder="เช่น แปลง A ESP32-S3" @keydown.enter="addDevice" />

            <label class="field-label">ประเภทอุปกรณ์</label>
            <select v-model="form.device_type" class="field-input">
              <option value="esp32">ESP32</option>
              <option value="rpi">Raspberry Pi</option>
              <option value="arduino">Arduino</option>
              <option value="radxa">Radxa</option>
              <option value="generic">Generic / Other</option>
            </select>

            <label class="field-label">คำอธิบาย</label>
            <input v-model="form.description" class="field-input" placeholder="ตำแหน่ง, sensor ที่ใช้, ฯลฯ" />

            <p v-if="addError" class="error-msg">{{ addError }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn-ghost" @click="showAddModal = false">ยกเลิก</button>
            <button class="btn-primary" :disabled="adding" @click="addDevice">
              {{ adding ? 'กำลังสร้าง…' : 'สร้างอุปกรณ์' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>

  <!-- Loading -->
  <div v-else class="loading-screen">
    <span class="spinner">◈</span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import ShareImageBar from '../components/ShareImageBar.vue'
import { numericFields, renderDashboardImage, safeFilename } from '../lib/shareImage'

interface Device {
  id: string; name: string; device_type: string; description: string
  last_seen: string | null; created_at: string; last_payload?: string | null
}

const alertStatus = ref<Record<string, boolean>>({})

interface Metric { key: string; value: string }

function parseMetrics(payload: string | null | undefined): Metric[] {
  if (!payload) return []
  try {
    const obj = JSON.parse(payload)
    if (typeof obj !== 'object' || Array.isArray(obj) || obj === null) return []
    return Object.entries(obj)
      .filter(([, v]) => typeof v === 'number' || (typeof v === 'string' && v !== '' && !isNaN(Number(v))))
      .slice(0, 4)
      .map(([k, v]) => ({ key: k, value: typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(2)) : String(v) }))
  } catch { return [] }
}

const router = useRouter()
const loading = ref(true)
const user = ref({ email: '', name: '', avatar_url: '', role: 'free', onboarded: true, admin_scopes: [] as string[] })
const isCmsAdmin = computed(() => user.value.role === 'super_admin' || user.value.admin_scopes.includes('terra'))
const devices = ref<Device[]>([])
const showAddModal = ref(false)
const adding = ref(false)
const addError = ref('')
const form = ref({ name: '', device_type: 'esp32', description: '' })
let pollTimer: ReturnType<typeof setInterval>

const deviceTypeLabel: Record<string, string> = {
  esp32: 'ESP32', rpi: 'Raspberry Pi', arduino: 'Arduino', radxa: 'Radxa', generic: 'Generic',
}

function renderShareImage(): Promise<Blob> {
  return renderDashboardImage(devices.value.map(d => ({
    name: d.name,
    type: deviceTypeLabel[d.device_type] ?? d.device_type,
    online: isOnline(d.last_seen),
    latest: numericFields(d.last_payload),
    lastSeen: d.last_seen,
  })))
}

function isOnline(lastSeen: string | null): boolean {
  if (!lastSeen) return false
  return Date.now() - new Date(lastSeen).getTime() < 5 * 60 * 1000
}

function relativeTime(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

async function loadUser() {
  const res = await fetch('/api/me')
  if (!res.ok) { router.replace('/'); return }
  const data = await res.json() as typeof user.value
  user.value = data
  if (!data.onboarded) {
    window.location.href = `https://auth.bs4u-tech.com/onboarding?next=${encodeURIComponent(window.location.origin + '/dashboard')}`
    return
  }
}

async function loadDevices() {
  const res = await fetch('/api/devices')
  if (res.ok) devices.value = await res.json()
  const aRes = await fetch('/api/alerts/status')
  if (aRes.ok) alertStatus.value = await aRes.json()
}

async function addDevice() {
  if (!form.value.name.trim()) { addError.value = 'กรุณาใส่ชื่ออุปกรณ์'; return }
  adding.value = true; addError.value = ''
  try {
    const res = await fetch('/api/devices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value),
    })
    if (!res.ok) { const e = await res.json(); addError.value = e.error; return }
    const d = await res.json()
    showAddModal.value = false
    form.value = { name: '', device_type: 'esp32', description: '' }
    router.push(`/devices/${d.id}`)
  } finally { adding.value = false }
}

async function logout() {
  // Call the real auth.bs4u-tech.com logout (not just terra's local cookie
  // clear) so the OAuth CSRF state cookie gets reset too, then land on the
  // public site rather than back on a login screen.
  await fetch('https://auth.bs4u-tech.com/logout', { method: 'POST', credentials: 'include' })
  window.location.href = 'https://www.bs4u-tech.com'
}

onMounted(async () => {
  await loadUser()
  await loadDevices()
  loading.value = false
  pollTimer = setInterval(loadDevices, 30_000)
})

onUnmounted(() => clearInterval(pollTimer))
</script>

<style scoped>
.header-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 10px; }
*, *::before, *::after { box-sizing: border-box; }

.shell {
  min-height: 100vh;
  background: #0a0c08;
  color: #d4d9c8;
  font-family: 'Sarabun', system-ui, sans-serif;
}

.nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: .75rem 1.5rem;
  background: #111510;
  border-bottom: 1px solid #1e2a1a;
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav-brand {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: .15em;
  color: #8ca050;
  flex-shrink: 0;
}

.nav-apps {
  display: flex;
  align-items: center;
  gap: .15rem;
  flex: 1;
  justify-content: center;
  flex-wrap: wrap;
}

.app-link {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: .8rem;
  font-weight: 600;
  letter-spacing: .08em;
  color: #4a5a3a;
  text-decoration: none;
  padding: .3rem .65rem;
  border-radius: 4px;
  transition: color .15s, background .15s;
  white-space: nowrap;
}
.app-link:hover { color: #8ca050; background: rgba(140,160,80,.08); }
.app-link--active { color: #8ca050; cursor: default; }

.nav-user {
  display: flex;
  align-items: center;
  gap: .75rem;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid #263320;
}

.nav-profile-link {
  font-size: .85rem;
  color: #8a9a78;
  text-decoration: none;
  transition: color .15s;
}
.nav-profile-link:hover { color: #8ca050; }

.nav-admin-link {
  font-size: .75rem;
  color: #c84040;
  text-decoration: none;
  border: 1px solid #6a1818;
  border-radius: 4px;
  padding: .2rem .5rem;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: .04em;
  transition: background .15s;
}
.nav-admin-link:hover { background: rgba(200,64,64,.1); }

.btn-logout {
  font-size: .8rem;
  color: #4a5a3a;
  text-decoration: none;
  padding: .25rem .6rem;
  border: 1px solid #1e2a1a;
  border-radius: 4px;
  transition: color .15s, border-color .15s;
}

.btn-logout:hover { color: #8a9a78; border-color: #263320; }

.main {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 1rem;
}

.page-title {
  font-family: 'Rajdhani', system-ui, sans-serif;
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: .05em;
  margin: 0 0 .25rem;
}

.page-sub {
  font-size: .8rem;
  color: #4a5a3a;
  font-family: 'JetBrains Mono', monospace;
  margin: 0;
}

.btn-primary {
  background: #8ca050;
  color: #0a0c08;
  border: none;
  border-radius: 5px;
  padding: .55rem 1.1rem;
  font-weight: 700;
  font-size: .9rem;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity .15s;
}

.btn-primary:hover:not(:disabled) { opacity: .85; }
.btn-primary:disabled { opacity: .5; cursor: not-allowed; }

.btn-ghost {
  background: transparent;
  color: #8a9a78;
  border: 1px solid #263320;
  border-radius: 5px;
  padding: .55rem 1.1rem;
  font-size: .9rem;
  cursor: pointer;
  transition: border-color .15s;
}

.btn-ghost:hover { border-color: #3d5c2e; }

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
  color: #4a5a3a;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.empty-icon { font-size: 3rem; color: #263320; }

.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}

.device-card {
  background: #131a10;
  border: 1px solid #263320;
  border-radius: 7px;
  padding: 1.25rem;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: .5rem;
  transition: border-color .15s, background .15s;
}

.device-card:hover { border-color: #3d5c2e; background: #161c13; }

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.device-type-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: .7rem;
  padding: .2rem .5rem;
  border-radius: 3px;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.esp32, .generic { background: rgba(140,160,80,.15); color: #8ca050; border: 1px solid #4a5828; }
.rpi, .radxa { background: rgba(200,168,50,.1); color: #c8a832; border: 1px solid #6a5010; }
.arduino { background: rgba(100,150,200,.1); color: #6496c8; border: 1px solid #2a3c5a; }

.card-indicators { display: flex; align-items: center; gap: .4rem; }

.alert-badge {
  font-size: .65rem; color: #c84040;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }

.status-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.online { background: #8ca050; box-shadow: 0 0 6px rgba(140,160,80,.5); }
.status-dot.offline { background: #263320; }

.device-name {
  font-weight: 600;
  font-size: 1rem;
  color: #d4d9c8;
}

.device-desc {
  font-size: .82rem;
  color: #4a5a3a;
  line-height: 1.4;
}

.device-meta {
  font-family: 'JetBrains Mono', monospace;
  font-size: .72rem;
  color: #4a5a3a;
  margin-top: auto;
  padding-top: .5rem;
  border-top: 1px solid #1e2a1a;
}

.muted { color: #263320; }

.metrics-row {
  display: flex;
  flex-wrap: wrap;
  gap: .35rem;
  padding: .5rem 0 .25rem;
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  gap: 0;
  border: 1px solid #263320;
  border-radius: 3px;
  font-family: 'JetBrains Mono', monospace;
  font-size: .68rem;
  overflow: hidden;
}

.metric-key {
  background: #161c13;
  color: #4a5a3a;
  padding: .2rem .4rem;
  border-right: 1px solid #263320;
}

.metric-val {
  background: transparent;
  color: #8ca050;
  padding: .2rem .4rem;
}

.metrics-raw {
  font-family: 'JetBrains Mono', monospace;
  font-size: .68rem;
  color: #4a5a3a;
  word-break: break-all;
  padding: .35rem 0;
}

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.7);
  display: flex; align-items: center; justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal {
  background: #111510;
  border: 1px solid #263320;
  border-radius: 8px;
  width: 100%; max-width: 440px;
}

.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #1e2a1a;
}

.modal-header h2 {
  font-size: 1.1rem; font-weight: 600; margin: 0;
}

.btn-close {
  background: none; border: none; color: #4a5a3a;
  cursor: pointer; font-size: 1.1rem; line-height: 1;
  padding: .25rem;
}

.btn-close:hover { color: #8a9a78; }

.modal-body {
  padding: 1.5rem;
  display: flex; flex-direction: column; gap: .75rem;
}

.field-label {
  font-size: .82rem; color: #8a9a78; font-weight: 600;
  letter-spacing: .03em;
}

.req { color: #c84040; }

.field-input {
  width: 100%;
  background: #0a0c08;
  border: 1px solid #263320;
  border-radius: 5px;
  padding: .55rem .75rem;
  color: #d4d9c8;
  font-family: 'Sarabun', system-ui, sans-serif;
  font-size: .9rem;
  outline: none;
  transition: border-color .15s;
}

.field-input:focus { border-color: #3d5c2e; }
.field-input option { background: #111510; }

.error-msg { font-size: .85rem; color: #c84040; margin: 0; }

.modal-footer {
  display: flex; justify-content: flex-end; gap: .75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #1e2a1a;
}

/* Loading */
.loading-screen {
  min-height: 100vh;
  background: #0a0c08;
  display: flex; align-items: center; justify-content: center;
}

.spinner {
  font-size: 2.5rem;
  color: #8ca050;
  animation: spin 1.5s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
