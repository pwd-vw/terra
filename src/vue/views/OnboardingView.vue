<template>
  <div class="ob-page">
    <div class="ob-card">
      <div class="ob-header">
        <span class="brand-glyph">◈</span>
        <div>
          <div class="brand-name">TERRA</div>
          <div class="brand-sub">ตั้งค่าโปรไฟล์เพื่อเริ่มใช้งาน</div>
        </div>
      </div>

      <div class="ob-steps">
        <span class="step" :class="{ active: step === 1, done: step > 1 }">1 ข้อมูลพื้นฐาน</span>
        <span class="step-sep">›</span>
        <span class="step" :class="{ active: step === 2, done: step > 2 }">2 ที่อยู่จัดส่ง</span>
        <span class="step-sep">›</span>
        <span class="step" :class="{ active: step === 3 }">3 รูปโปรไฟล์</span>
      </div>

      <form @submit.prevent="step < 3 ? nextStep() : submit()">
        <!-- Step 1: Basic info -->
        <template v-if="step === 1">
          <div class="field-group">
            <label class="label">ชื่อ-นามสกุล <span class="req">*</span></label>
            <input v-model="form.display_name" class="input" type="text" placeholder="ชื่อที่แสดงในระบบ" required />
          </div>
          <div class="field-row">
            <div class="field-group">
              <label class="label">เบอร์โทรศัพท์</label>
              <input v-model="form.phone" class="input" type="tel" placeholder="08x-xxx-xxxx" />
            </div>
            <div class="field-group">
              <label class="label">อีเมลสำรอง</label>
              <input v-model="form.backup_email" class="input" type="email" placeholder="backup@example.com" />
            </div>
          </div>
          <div class="field-group">
            <label class="label">องค์กร / บริษัท</label>
            <input v-model="form.organization" class="input" type="text" placeholder="PWD Vision Works" />
          </div>
        </template>

        <!-- Step 2: Shipping address -->
        <template v-if="step === 2">
          <div class="field-group">
            <label class="label">ที่อยู่ (บ้านเลขที่ / ถนน / ซอย)</label>
            <input v-model="form.address_street" class="input" type="text" placeholder="123 ถ.พหลโยธิน" />
          </div>
          <div class="field-row">
            <div class="field-group">
              <label class="label">ตำบล / แขวง</label>
              <input v-model="form.address_sub" class="input" type="text" placeholder="ลาดยาว" />
            </div>
            <div class="field-group">
              <label class="label">อำเภอ / เขต</label>
              <input v-model="form.address_district" class="input" type="text" placeholder="จตุจักร" />
            </div>
          </div>
          <div class="field-row">
            <div class="field-group">
              <label class="label">จังหวัด</label>
              <input v-model="form.address_province" class="input" type="text" placeholder="กรุงเทพมหานคร" />
            </div>
            <div class="field-group">
              <label class="label">รหัสไปรษณีย์</label>
              <input v-model="form.address_postal" class="input" type="text" placeholder="10900" maxlength="5" />
            </div>
          </div>
          <p class="field-hint">ใช้สำหรับจัดส่งสินค้าและของกำนัล — สามารถเว้นว่างและแก้ไขภายหลังได้</p>
        </template>

        <!-- Step 3: Avatar -->
        <template v-if="step === 3">
          <div class="avatar-area">
            <div class="avatar-preview-wrap">
              <img v-if="avatarPreview" :src="avatarPreview" class="avatar-preview" alt="preview" />
              <div v-else class="avatar-placeholder">{{ (form.display_name || 'U')[0].toUpperCase() }}</div>
            </div>
            <div class="avatar-actions">
              <label class="btn-upload">
                เลือกรูปภาพ
                <input type="file" accept="image/*" @change="onFileSelect" style="display:none" />
              </label>
              <p class="field-hint">รองรับ JPG, PNG, WebP — ขนาดสูงสุด 2 MB<br>ระบบจะแปลงเป็น WebP อัตโนมัติ</p>
            </div>
          </div>
        </template>

        <div v-if="error" class="error-msg">{{ error }}</div>

        <div class="btn-row">
          <button v-if="step > 1" type="button" class="btn-back" @click="step--">← ย้อนกลับ</button>
          <button type="submit" class="btn-next" :disabled="saving">
            {{ step < 3 ? 'ถัดไป →' : saving ? 'กำลังบันทึก…' : 'เริ่มใช้งาน TERRA ◈' }}
          </button>
        </div>
      </form>

      <button class="btn-skip" @click="skip">ข้ามตอนนี้ — กรอกภายหลัง</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const AUTH = 'https://auth.bs4u-tech.com'
const router = useRouter()

const step  = ref(1)
const saving = ref(false)
const error  = ref('')
const avatarFile = ref<File | null>(null)
const avatarPreview = ref('')

const form = ref({
  display_name: '', phone: '', organization: '', backup_email: '',
  address_street: '', address_sub: '', address_district: '', address_province: '', address_postal: '',
})

function nextStep() {
  if (step.value === 1 && !form.value.display_name.trim()) {
    error.value = 'กรุณากรอกชื่อ-นามสกุลก่อน'
    return
  }
  error.value = ''
  step.value++
}

function onFileSelect(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 2 * 1024 * 1024) { error.value = 'ไฟล์ใหญ่เกิน 2 MB'; return }
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
  error.value = ''
}

async function uploadAvatar(): Promise<void> {
  if (!avatarFile.value) return
  const canvas = document.createElement('canvas')
  const img = new Image()
  img.src = avatarPreview.value
  await new Promise(r => { img.onload = r })
  const size = Math.min(img.width, img.height, 512)
  canvas.width = size; canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, size, size)
  const webpBlob = await new Promise<Blob>(r => canvas.toBlob(b => r(b!), 'image/webp', 0.85))
  const fd = new FormData()
  fd.append('avatar', new File([webpBlob], 'avatar.webp', { type: 'image/webp' }))
  await fetch(`${AUTH}/profile/avatar`, { method: 'POST', credentials: 'include', body: fd })
}

async function submit() {
  if (!form.value.display_name.trim()) { error.value = 'กรุณากรอกชื่อ-นามสกุล'; return }
  saving.value = true; error.value = ''
  try {
    const res = await fetch(`${AUTH}/profile`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form.value, onboarded: 'true' }),
    })
    if (!res.ok) { error.value = 'เกิดข้อผิดพลาด กรุณาลองใหม่'; return }
    if (avatarFile.value) await uploadAvatar()
    router.replace('/dashboard')
  } catch {
    error.value = 'ไม่สามารถเชื่อมต่อได้ กรุณาลองใหม่'
  } finally { saving.value = false }
}

async function skip() {
  saving.value = true
  try {
    await fetch(`${AUTH}/profile`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ display_name: '', onboarded: 'true' }),
    })
  } finally { saving.value = false }
  router.replace('/dashboard')
}
</script>

<style scoped>
:root {
  --bg-void: #0a0c08; --bg-card: #131a10; --border-card: #263320; --border-focus: #3d5c2e;
  --text-primary: #d4d9c8; --text-secondary: #8a9a78; --text-muted: #4a5a3a;
  --olive: #8ca050; --olive-dim: #4a5828; --red: #c84040;
  --font-data: 'JetBrains Mono', monospace; --font-thai: 'Sarabun', system-ui, sans-serif;
  --font-display: 'Rajdhani', system-ui, sans-serif;
}

.ob-page {
  min-height: 100vh; background: var(--bg-void); display: flex;
  align-items: center; justify-content: center; padding: 1.5rem;
  font-family: var(--font-thai); color: var(--text-primary);
}

.ob-card {
  width: 100%; max-width: 520px; background: var(--bg-card);
  border: 1px solid var(--border-card); border-radius: 8px; padding: 2.5rem 2rem;
}

.ob-header {
  display: flex; align-items: center; gap: 1rem; margin-bottom: 1.75rem;
}

.brand-glyph { font-size: 2rem; color: var(--olive); line-height: 1; }
.brand-name { font-family: var(--font-display); font-size: 1.75rem; font-weight: 700; letter-spacing: .15em; line-height: 1; }
.brand-sub { font-size: .8rem; color: var(--text-secondary); margin-top: 2px; }

.ob-steps {
  display: flex; align-items: center; gap: .5rem;
  margin-bottom: 1.75rem; font-family: var(--font-data); font-size: .7rem;
}
.step { color: var(--text-muted); transition: color .2s; }
.step.active { color: var(--olive); font-weight: 600; }
.step.done { color: var(--text-secondary); }
.step-sep { color: var(--text-muted); }

.field-group { display: flex; flex-direction: column; gap: .4rem; margin-bottom: 1rem; }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
.label { font-size: .8rem; color: var(--text-secondary); }
.req { color: var(--red); }
.input {
  background: #0d1209; border: 1px solid var(--border-card); color: var(--text-primary);
  border-radius: 5px; padding: .55rem .75rem; font-size: .9rem;
  font-family: var(--font-thai); transition: border-color .15s; width: 100%;
}
.input:focus { outline: none; border-color: var(--border-focus); }
.input::placeholder { color: var(--text-muted); }

.field-hint { font-size: .75rem; color: var(--text-muted); line-height: 1.5; margin-top: .25rem; }

.avatar-area {
  display: flex; align-items: flex-start; gap: 1.5rem; margin-bottom: 1.5rem;
}
.avatar-preview-wrap { flex-shrink: 0; }
.avatar-preview { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border-focus); }
.avatar-placeholder {
  width: 96px; height: 96px; border-radius: 50%;
  background: var(--olive-dim); color: var(--olive); font-size: 2rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  border: 2px solid var(--border-card);
}
.avatar-actions { display: flex; flex-direction: column; gap: .75rem; padding-top: .5rem; }
.btn-upload {
  display: inline-block; cursor: pointer;
  background: none; border: 1px solid var(--olive-dim); color: var(--olive);
  border-radius: 5px; padding: .45rem .9rem; font-size: .85rem;
  transition: background .15s;
}
.btn-upload:hover { background: var(--olive-dim); }

.error-msg { color: var(--red); font-size: .8rem; margin-bottom: .75rem; }

.btn-row { display: flex; gap: .75rem; margin-top: 1.5rem; }
.btn-back {
  background: none; border: 1px solid var(--border-card); color: var(--text-secondary);
  border-radius: 5px; padding: .6rem 1.2rem; font-size: .9rem; cursor: pointer;
  transition: border-color .15s;
}
.btn-back:hover { border-color: var(--border-focus); }
.btn-next {
  flex: 1; background: var(--olive-dim); border: 1px solid var(--olive); color: var(--olive);
  border-radius: 5px; padding: .65rem 1.5rem; font-size: .95rem; font-weight: 600;
  cursor: pointer; transition: background .15s; font-family: var(--font-display); letter-spacing: .05em;
}
.btn-next:hover:not(:disabled) { background: rgba(140,160,80,.25); }
.btn-next:disabled { opacity: .5; cursor: default; }

.btn-skip {
  display: block; width: 100%; margin-top: 1rem; background: none; border: none;
  color: var(--text-muted); font-size: .8rem; cursor: pointer; text-align: center;
  transition: color .15s; padding: .5rem;
}
.btn-skip:hover { color: var(--text-secondary); }
</style>
