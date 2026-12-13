<template>
  <div class="admin-page" v-if="!loading">
    <p v-if="!authorized" class="msg">กำลังนำทาง…</p>
    <div v-else class="placeholder">
      <h1><router-link to="/" class="brand-link">◈ TERRA CMS</router-link></h1>
      <p>ยืนยันสิทธิ์ CMS admin แล้ว — ยังไม่มีระบบจัดการเนื้อหาให้ใช้งาน</p>
      <router-link to="/dashboard" class="back-link">← กลับไป Dashboard</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const loading = ref(true)
const authorized = ref(false)

onMounted(async () => {
  const res = await fetch('/api/me')
  if (!res.ok) {
    window.location.href = 'https://auth.bs4u-tech.com/login?redirect=' + encodeURIComponent(window.location.href)
    return
  }
  const user = await res.json() as { role: string; admin_scopes: string[] }
  const isCmsAdmin = user.role === 'super_admin' || user.admin_scopes.includes('terra')
  if (!isCmsAdmin) {
    window.location.href = 'https://www.bs4u-tech.com'
    return
  }
  authorized.value = true
  loading.value = false
})
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0a0c08;
  color: #d4d9c8;
  font-family: 'Sarabun', system-ui, sans-serif;
  text-align: center;
  padding: 2rem;
}
.placeholder h1 {
  font-family: 'Rajdhani', system-ui, sans-serif;
  letter-spacing: .05em;
  margin-bottom: .75rem;
}
.brand-link { color: #8ca050; text-decoration: none; }
.brand-link:hover { text-decoration: underline; }
.back-link {
  display: inline-block;
  margin-top: 1.5rem;
  color: #8ca050;
  text-decoration: none;
  font-size: .85rem;
}
.back-link:hover { text-decoration: underline; }
.msg { color: #8a9a78; }
</style>
