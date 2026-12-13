<template>
  <div class="share-bar">
    <button class="sb-btn" :disabled="!!busy" @click="save" title="บันทึกเป็นไฟล์ภาพ PNG">
      {{ busy === 'save' ? '…' : '🖼 บันทึกภาพ' }}
    </button>
    <button v-if="canShare" class="sb-btn" :disabled="!!busy" @click="share" title="แชร์ภาพผ่านแอปในเครื่อง">
      {{ busy === 'share' ? '…' : '↗ แชร์ภาพ' }}
    </button>
    <a v-if="postUrl" class="sb-btn sb-post" :href="postUrl" target="_blank" rel="noopener" title="โพสต์ภาพเป็นผลงานบน bs4u-tech.com">
      โพสต์ผลงานที่ BS4U ↗
    </a>
    <span v-if="note" class="sb-note">{{ note }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { canShareFiles, downloadBlob, shareBlob, WWW_POST_URL } from '../lib/shareImage'

const props = withDefaults(defineProps<{
  render: () => Promise<Blob>
  filename: string
  title: string
  postUrl?: string | null
}>(), { postUrl: WWW_POST_URL })

const busy = ref<'' | 'save' | 'share'>('')
const note = ref('')
const canShare = canShareFiles()
let noteTimer: ReturnType<typeof setTimeout> | undefined

function flash(msg: string) {
  note.value = msg
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => (note.value = ''), 4000)
}

async function save() {
  busy.value = 'save'
  try {
    downloadBlob(await props.render(), props.filename)
    flash('บันทึกภาพแล้ว — นำไปโพสต์ผลงานได้เลย')
  } catch {
    flash('สร้างภาพไม่สำเร็จ ลองใหม่อีกครั้ง')
  } finally {
    busy.value = ''
  }
}

async function share() {
  busy.value = 'share'
  try {
    const r = await shareBlob(await props.render(), props.filename, props.title)
    if (r === 'downloaded') flash('เครื่องนี้แชร์ไฟล์ไม่ได้ — บันทึกภาพให้แทนแล้ว')
  } catch {
    flash('สร้างภาพไม่สำเร็จ ลองใหม่อีกครั้ง')
  } finally {
    busy.value = ''
  }
}
</script>

<style scoped>
.share-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.sb-btn {
  font: 600 13px 'Sarabun', system-ui, sans-serif;
  padding: 6px 12px; border-radius: 8px; cursor: pointer; text-decoration: none;
  background: transparent; color: #c8d4a8; border: 1px solid #3a4628;
}
.sb-btn:hover:not(:disabled) { border-color: #8ca050; color: #e8ecd8; }
.sb-btn:disabled { opacity: .6; cursor: wait; }
.sb-post { background: #8ca050; color: #0a0c08; border-color: #8ca050; }
.sb-post:hover { background: #a3b864; color: #0a0c08; }
.sb-note { font: 400 12px 'Sarabun', system-ui, sans-serif; color: #8a9478; }
</style>
