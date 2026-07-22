<template>
  <form class="cf-form" @submit.prevent="submit" novalidate>
    <!-- Honeypot — hidden from humans, bots will fill it -->
    <input class="cf-hp" v-model="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />

    <div class="cf-row">
      <div class="cf-field">
        <label class="cf-label">ชื่อ <span class="cf-req">*</span></label>
        <input
          v-model="author"
          class="cf-input"
          :class="{ error: errors.author }"
          placeholder="ชื่อที่ต้องการแสดง"
          maxlength="60"
          :disabled="submitting || done"
        />
        <span v-if="errors.author" class="cf-error">{{ errors.author }}</span>
      </div>
    </div>

    <div class="cf-field">
      <label class="cf-label">
        ความเห็น <span class="cf-req">*</span>
        <span v-if="replyTo" class="cf-reply-tag">ตอบกลับ {{ replyTo }}</span>
        <span class="cf-charcount" :class="{ warn: content.length > 1800 }">{{ content.length }}/2000</span>
      </label>
      <textarea
        v-model="content"
        class="cf-input cf-textarea"
        :class="{ error: errors.content }"
        placeholder="แสดงความคิดเห็น คำถาม หรือข้อเสนอแนะ…"
        rows="4"
        maxlength="2000"
        :disabled="submitting || done"
      />
      <span v-if="errors.content" class="cf-error">{{ errors.content }}</span>
    </div>

    <!-- Cloudflare Turnstile -->
    <div class="cf-captcha-wrap">
      <div ref="tsContainer" class="cf-turnstile-mount"></div>
      <p v-if="!turnstileReady" class="cf-captcha-hint">กำลังโหลดระบบยืนยัน…</p>
      <span v-if="errors.token" class="cf-error">{{ errors.token }}</span>
    </div>

    <div class="cf-actions">
      <button v-if="parentId" type="button" class="cf-btn-cancel" @click="$emit('cancel')" :disabled="submitting">
        ยกเลิก
      </button>
      <button type="submit" class="cf-btn-submit" :disabled="submitting || done || !turnstileReady">
        <span v-if="submitting">กำลังส่ง…</span>
        <span v-else>ส่งความเห็น →</span>
      </button>
    </div>

    <!-- Result messages -->
    <div v-if="done && approved" class="cf-msg success">
      ✓ ความเห็นของคุณถูกโพสต์แล้ว
    </div>
    <div v-if="done && !approved" class="cf-msg pending">
      ⏳ ความเห็นของคุณจะปรากฏหลังจากได้รับการอนุมัติ
    </div>
    <div v-if="submitError" class="cf-msg error">{{ submitError }}</div>
  </form>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// ── Replace with your Turnstile site key from Cloudflare Dashboard → Turnstile ──
const TURNSTILE_SITE_KEY = '0x4AAAAAAD6Ypzx8hRDMzQm3'

const props = defineProps<{
  postSlug: string
  parentId?: number
  replyTo?: string
}>()

const emit = defineEmits<{
  submitted: [approved: boolean, comment: { id: number; parent_id: number | null; author: string; content: string; created_at: string }]
  cancel: []
}>()

const author      = ref('')
const content     = ref('')
const hp          = ref('')        // honeypot
const token       = ref('')        // Turnstile token
const submitting  = ref(false)
const done        = ref(false)
const approved    = ref(false)
const submitError = ref('')
const tsContainer = ref<HTMLElement | null>(null)
const turnstileReady = ref(false)
const tsWidgetId  = ref<string | null>(null)
const startTime   = Date.now()

const errors = ref<{ author?: string; content?: string; token?: string }>({})

declare global {
  interface Window {
    turnstile?: {
      render(el: HTMLElement, opts: object): string
      reset(id: string): void
      remove(id: string): void
    }
    onTurnstileLoad?: () => void
  }
}

function initTurnstile() {
  if (!tsContainer.value || !window.turnstile) return
  tsWidgetId.value = window.turnstile.render(tsContainer.value, {
    sitekey: TURNSTILE_SITE_KEY,
    theme: 'dark',
    size: 'compact',
    callback: (t: string) => { token.value = t; turnstileReady.value = true; errors.value.token = '' },
    'expired-callback': () => { token.value = ''; turnstileReady.value = false },
    'error-callback': () => { turnstileReady.value = false },
  })
}

onMounted(() => {
  if (window.turnstile) {
    initTurnstile()
  } else {
    window.onTurnstileLoad = initTurnstile
    if (!document.querySelector('#cf-turnstile-script')) {
      const s = document.createElement('script')
      s.id = 'cf-turnstile-script'
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit'
      s.async = true; s.defer = true
      document.head.appendChild(s)
    }
  }
})

onUnmounted(() => {
  if (tsWidgetId.value && window.turnstile) {
    window.turnstile.remove(tsWidgetId.value)
  }
})

function validate(): boolean {
  errors.value = {}
  if (!author.value.trim()) { errors.value.author = 'กรุณาใส่ชื่อ'; return false }
  if (!content.value.trim()) { errors.value.content = 'กรุณาใส่ความเห็น'; return false }
  if (content.value.trim().length < 5) { errors.value.content = 'ความเห็นสั้นเกินไป'; return false }
  if (!token.value) { errors.value.token = 'กรุณารอระบบยืนยันตัวตน'; return false }
  return true
}

async function submit() {
  if (!validate() || submitting.value) return
  submitting.value = true
  submitError.value = ''

  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: props.postSlug,
        parentId: props.parentId ?? null,
        author: author.value.trim(),
        content: content.value.trim(),
        token: token.value,
        hp: hp.value,
        t: startTime,
      }),
    })
    const data = await res.json() as { ok?: boolean; approved?: boolean; id?: number; error?: string }

    if (!res.ok || !data.ok) {
      submitError.value = data.error ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่'
      if (tsWidgetId.value && window.turnstile) window.turnstile.reset(tsWidgetId.value)
      token.value = ''; turnstileReady.value = false
      return
    }

    approved.value = data.approved ?? false
    done.value = true
    emit('submitted', approved.value, {
      id: data.id ?? 0,
      parent_id: props.parentId ?? null,
      author: author.value.trim(),
      content: content.value.trim(),
      created_at: new Date().toISOString(),
    })
    author.value = ''; content.value = ''
  } catch {
    submitError.value = 'ไม่สามารถเชื่อมต่อได้ กรุณาลองใหม่'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.cf-form { display: flex; flex-direction: column; gap: 14px; }

.cf-hp {
  position: absolute; left: -9999px; width: 1px; height: 1px;
  overflow: hidden; opacity: 0; pointer-events: none;
}

.cf-row { display: grid; grid-template-columns: 1fr; gap: 14px; }

.cf-field { display: flex; flex-direction: column; gap: 4px; }

.cf-label {
  font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
  color: var(--text-secondary, #8a9a78); text-transform: uppercase;
  display: flex; align-items: center; gap: 6px;
}
.cf-req { color: #c84040; }
.cf-reply-tag {
  font-size: 10px; background: rgba(200,168,50,0.15); color: #c8a832;
  padding: 1px 6px; border-radius: 3px; text-transform: none; letter-spacing: 0;
}
.cf-charcount {
  margin-left: auto; font-size: 10px; color: var(--text-muted, #4a5a3a);
  font-family: 'JetBrains Mono', monospace; letter-spacing: 0; text-transform: none;
}
.cf-charcount.warn { color: #d4862a; }

.cf-input {
  background: var(--bg-surface, #111510);
  border: 1px solid var(--border-card, #263320);
  border-radius: 4px; color: var(--text-primary, #d4d9c8);
  font-size: 14px; padding: 10px 12px;
  transition: border-color 0.15s; outline: none;
  font-family: inherit; width: 100%;
}
.cf-input:focus { border-color: var(--border-focus, #3d5c2e); }
.cf-input.error { border-color: #c84040; }
.cf-input:disabled { opacity: 0.5; cursor: not-allowed; }
.cf-textarea { resize: vertical; min-height: 100px; line-height: 1.6; }

.cf-error { font-size: 11px; color: #c84040; }

.cf-captcha-wrap { min-height: 64px; }
.cf-turnstile-mount { display: inline-block; }
.cf-captcha-hint {
  font-size: 11px; color: var(--text-muted, #4a5a3a);
  font-family: 'JetBrains Mono', monospace;
}

.cf-actions { display: flex; gap: 10px; align-items: center; }

.cf-btn-submit {
  padding: 10px 22px;
  background: rgba(140,160,80,0.15);
  border: 1px solid rgba(140,160,80,0.5);
  border-radius: 4px; color: #8ca050;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background 0.15s;
}
.cf-btn-submit:hover:not(:disabled) { background: rgba(140,160,80,0.25); }
.cf-btn-submit:disabled { opacity: 0.4; cursor: not-allowed; }

.cf-btn-cancel {
  padding: 10px 16px; background: transparent;
  border: 1px solid var(--border-dim, #1e2a1a);
  border-radius: 4px; color: var(--text-secondary, #8a9a78);
  font-size: 12px; cursor: pointer; transition: background 0.15s;
}
.cf-btn-cancel:hover { background: var(--bg-hover, #1c2418); }

.cf-msg {
  padding: 10px 14px; border-radius: 4px; font-size: 13px;
  font-family: 'JetBrains Mono', monospace;
}
.cf-msg.success { background: rgba(122,182,72,0.12); border: 1px solid rgba(122,182,72,0.3); color: #7ab648; }
.cf-msg.pending { background: rgba(212,134,26,0.12); border: 1px solid rgba(212,134,26,0.3); color: #d4862a; }
.cf-msg.error   { background: rgba(200,64,64,0.12);  border: 1px solid rgba(200,64,64,0.3);  color: #c84040; }
</style>
