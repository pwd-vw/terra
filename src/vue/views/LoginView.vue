<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <span class="brand-glyph">◈</span>
        <div>
          <div class="brand-name">TERRA</div>
          <div class="brand-sub">IoT Sensor Platform</div>
        </div>
      </div>

      <p class="tagline">
        เชื่อมต่ออุปกรณ์ · เก็บข้อมูลเซ็นเซอร์ · วิเคราะห์ real-time
      </p>

      <button class="btn-google" @click="loginWithGoogle">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>

      <div class="divider"></div>

      <div class="feature-list">
        <div class="feature">
          <span class="f-icon">⬡</span>
          <span>HTTP POST ingestion — ส่งข้อมูลจาก ESP32, RPi, Arduino, Radxa</span>
        </div>
        <div class="feature">
          <span class="f-icon">◈</span>
          <span>API Key ต่ออุปกรณ์ — ปลอดภัย ง่าย ไม่ต้องตั้งค่า MQTT broker</span>
        </div>
        <div class="feature">
          <span class="f-icon">▲</span>
          <span>Dashboard real-time polling — เห็น telemetry ทันทีที่ส่งมา</span>
        </div>
      </div>
    </div>

  </div>
  <bs4u-footer></bs4u-footer>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function loginWithGoogle() {
  const redirect = encodeURIComponent(`${window.location.origin}/dashboard`)
  window.location.href = `https://auth.bs4u-tech.com/login?redirect=${redirect}`
}

onMounted(async () => {
  try {
    const res = await fetch('/api/me')
    if (res.ok) router.replace('/dashboard')
  } catch { /* not logged in */ }
})
</script>

<style scoped>
:root {
  --bg-void: #0a0c08; --bg-surface: #111510; --bg-panel: #161c13; --bg-card: #131a10;
  --border-dim: #1e2a1a; --border-card: #263320; --border-focus: #3d5c2e;
  --text-primary: #d4d9c8; --text-secondary: #8a9a78; --text-muted: #4a5a3a;
  --olive: #8ca050; --olive-dim: #4a5828; --olive-glow: rgba(140,160,80,.08);
  --cyan: #c8a832;
  --font-data: 'JetBrains Mono', monospace;
  --font-thai: 'Sarabun', system-ui, sans-serif;
  --font-display: 'Rajdhani', system-ui, sans-serif;
}

.login-page {
  min-height: 100vh;
  background: var(--bg-void);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  font-family: var(--font-thai);
  color: var(--text-primary);
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 2.5rem 2rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.brand-glyph {
  font-size: 2.5rem;
  color: var(--olive);
  line-height: 1;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: .15em;
  color: var(--text-primary);
  line-height: 1;
}

.brand-sub {
  font-family: var(--font-data);
  font-size: .7rem;
  color: var(--text-muted);
  letter-spacing: .1em;
  margin-top: 2px;
}

.tagline {
  font-size: .9rem;
  color: var(--text-secondary);
  margin-bottom: 2rem;
  line-height: 1.6;
}

.btn-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .75rem;
  width: 100%;
  padding: .75rem 1rem;
  background: #fff;
  color: #1f1f1f;
  border-radius: 6px;
  font-weight: 600;
  font-size: .95rem;
  text-decoration: none;
  transition: background .15s, box-shadow .15s;
}

.btn-google:hover {
  background: #f5f5f5;
  box-shadow: 0 2px 8px rgba(0,0,0,.3);
}

.divider {
  border-top: 1px solid var(--border-dim);
  margin: 2rem 0;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: .75rem;
}

.feature {
  display: flex;
  gap: .75rem;
  align-items: flex-start;
  font-size: .85rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.f-icon {
  color: var(--olive);
  flex-shrink: 0;
  margin-top: .1rem;
}

.login-footer {
  margin-top: 2rem;
  font-family: var(--font-data);
  font-size: .7rem;
  color: var(--text-muted);
  letter-spacing: .1em;
}
</style>
