// สร้างภาพสำหรับแชร์ผลงาน (กราฟอุปกรณ์ / ภาพรวมแดชบอร์ด) ด้วย canvas — ไม่ต้องใช้ไลบรารีเพิ่ม
// ภาพไม่มี API key หรือข้อมูลบัญชี มีเฉพาะชื่ออุปกรณ์ ค่าที่วัด และกราฟ

export interface ChartPoint { value: number; time: string }
export interface DeviceImageInput {
  name: string
  type: string
  online: boolean
  latest: Record<string, number>
  metric: string
  points: ChartPoint[]
  range: string
}
export interface DashboardDevice { name: string; type: string; online: boolean; latest: Record<string, number>; lastSeen: string | null }

const W = 1200
const H = 675
const C = {
  bg: '#0a0c08', panel: '#12160e', border: '#2a3320', text: '#e8ecd8', muted: '#8a9478',
  accent: '#8ca050', accentSoft: 'rgba(140,160,80,.28)', online: '#7fbf5a', offline: '#8a6a50',
}
const FONT = "'Sarabun', 'Noto Sans Thai', system-ui, sans-serif"
const MONO = "'JetBrains Mono', ui-monospace, monospace"

const WWW_POST_URL = 'https://www.bs4u-tech.com/courses/mqtt-mosquitto/terra-dashboard-boss/'
export { WWW_POST_URL }

function fmt(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) >= 100 ? 1 : 2)
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
}

function clip(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1)
  return t + '…'
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke() }
}

async function newCanvas(): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  if (document.fonts?.ready) await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = W * 2                         // ความละเอียด 2 เท่า ภาพคมบนจอมือถือ
  canvas.height = H * 2
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)
  return { canvas, ctx }
}

function header(ctx: CanvasRenderingContext2D, title: string, subtitle: string) {
  ctx.fillStyle = C.accent
  ctx.font = `700 22px ${MONO}`
  ctx.fillText('◈ TERRA', 48, 58)
  ctx.fillStyle = C.muted
  ctx.font = `400 16px ${FONT}`
  ctx.textAlign = 'right'
  ctx.fillText(new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }), W - 48, 58)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.text
  ctx.font = `700 40px ${FONT}`
  ctx.fillText(clip(ctx, title, W - 96), 48, 118)
  ctx.fillStyle = C.muted
  ctx.font = `400 19px ${FONT}`
  ctx.fillText(clip(ctx, subtitle, W - 96), 48, 150)
}

function footer(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = C.border
  ctx.fillRect(48, H - 62, W - 96, 1)
  ctx.fillStyle = C.muted
  ctx.font = `400 16px ${FONT}`
  ctx.fillText('terra.bs4u-tech.com · Open Sensor Platform', 48, H - 30)
  ctx.textAlign = 'right'
  ctx.fillStyle = C.accent
  ctx.fillText('BS4U Maker Lab · bs4u-tech.com', W - 48, H - 30)
  ctx.textAlign = 'left'
}

function statusPill(ctx: CanvasRenderingContext2D, online: boolean, x: number, y: number) {
  const label = online ? 'Online' : 'Offline'
  ctx.font = `600 16px ${MONO}`
  const w = ctx.measureText(label).width + 44
  roundRect(ctx, x - w, y - 24, w, 34, 17, C.panel, online ? C.online : C.offline)
  ctx.beginPath()
  ctx.arc(x - w + 18, y - 7, 5, 0, Math.PI * 2)
  ctx.fillStyle = online ? C.online : C.offline
  ctx.fill()
  ctx.fillStyle = C.text
  ctx.fillText(label, x - w + 30, y - 1)
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'))
}

/** ภาพกราฟของอุปกรณ์เดียว: ค่าล่าสุด + กราฟฟิลด์ที่เลือก + min/max/avg */
export async function renderDeviceImage(input: DeviceImageInput): Promise<Blob> {
  const { canvas, ctx } = await newCanvas()
  header(ctx, input.name, `${input.type} · กราฟ ${input.metric || '-'} ช่วง ${input.range} · ${input.points.length} readings`)
  statusPill(ctx, input.online, W - 48, 118)

  // ค่าล่าสุด (สูงสุด 4 ฟิลด์)
  const entries = Object.entries(input.latest).slice(0, 4)
  const boxW = 190
  entries.forEach(([k, v], i) => {
    const x = 48 + i * (boxW + 16)
    roundRect(ctx, x, 176, boxW, 86, 12, C.panel, k === input.metric ? C.accent : C.border)
    ctx.fillStyle = C.text
    ctx.font = `700 32px ${MONO}`
    ctx.fillText(clip(ctx, fmt(v), boxW - 28), x + 16, 222)
    ctx.fillStyle = C.muted
    ctx.font = `400 16px ${FONT}`
    ctx.fillText(clip(ctx, k, boxW - 28), x + 16, 248)
  })

  // กราฟ
  const gx = 48, gy = 288, gw = W - 96, gh = 270
  roundRect(ctx, gx, gy, gw, gh, 14, C.panel, C.border)
  const pts = input.points
  if (pts.length >= 2) {
    const vals = pts.map(p => p.value)
    const min = Math.min(...vals), max = Math.max(...vals)
    const span = max - min || 1
    const px = (i: number) => gx + 70 + (i / (pts.length - 1)) * (gw - 100)
    const py = (v: number) => gy + 28 + (1 - (v - min) / span) * (gh - 78)
    const grad = ctx.createLinearGradient(0, gy, 0, gy + gh)
    grad.addColorStop(0, C.accentSoft)
    grad.addColorStop(1, 'rgba(140,160,80,0)')
    ctx.beginPath()
    ctx.moveTo(px(0), gy + gh - 50)
    pts.forEach((p, i) => ctx.lineTo(px(i), py(p.value)))
    ctx.lineTo(px(pts.length - 1), gy + gh - 50)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()
    ctx.beginPath()
    pts.forEach((p, i) => (i ? ctx.lineTo(px(i), py(p.value)) : ctx.moveTo(px(i), py(p.value))))
    ctx.strokeStyle = C.accent
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.stroke()
    ctx.fillStyle = C.muted
    ctx.font = `400 15px ${MONO}`
    ctx.fillText(fmt(max), gx + 14, py(max) + 5)
    ctx.fillText(fmt(min), gx + 14, py(min) + 5)
    ctx.font = `400 15px ${FONT}`
    ctx.fillText(timeLabel(pts[0].time), gx + 70, gy + gh - 18)
    ctx.textAlign = 'right'
    ctx.fillText(timeLabel(pts[pts.length - 1].time), gx + gw - 30, gy + gh - 18)
    ctx.textAlign = 'left'
    const avg = vals.reduce((s, v) => s + v, 0) / vals.length
    ctx.fillStyle = C.text
    ctx.font = `600 16px ${MONO}`
    ctx.textAlign = 'center'
    ctx.fillText(`min ${fmt(min)}   ·   max ${fmt(max)}   ·   avg ${fmt(Number(avg.toFixed(2)))}`, gx + gw / 2, gy + gh - 18)
    ctx.textAlign = 'left'
  } else {
    ctx.fillStyle = C.muted
    ctx.font = `400 20px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('ข้อมูลยังไม่พอทำกราฟ (ต้องมีอย่างน้อย 2 ค่า)', gx + gw / 2, gy + gh / 2)
    ctx.textAlign = 'left'
  }
  footer(ctx)
  return toBlob(canvas)
}

/** ภาพรวมแดชบอร์ด: การ์ดอุปกรณ์สูงสุด 6 ตัว พร้อมสถานะและค่าล่าสุด */
export async function renderDashboardImage(devices: DashboardDevice[]): Promise<Blob> {
  const { canvas, ctx } = await newCanvas()
  const online = devices.filter(d => d.online).length
  header(ctx, 'แดชบอร์ดอุปกรณ์ IoT ของฉัน', `${devices.length} อุปกรณ์ · ออนไลน์ ${online} · ข้อมูลจาก terra.bs4u-tech.com`)
  const shown = devices.slice(0, 6)
  const cols = shown.length <= 2 ? shown.length || 1 : 3
  const cw = (W - 96 - (cols - 1) * 20) / cols
  const ch = shown.length > 3 ? 205 : 300
  shown.forEach((d, i) => {
    const x = 48 + (i % cols) * (cw + 20)
    const y = 180 + Math.floor(i / cols) * (ch + 20)
    roundRect(ctx, x, y, cw, ch, 14, C.panel, C.border)
    ctx.fillStyle = C.accent
    ctx.font = `600 14px ${MONO}`
    ctx.fillText(d.type.toUpperCase(), x + 20, y + 34)
    ctx.beginPath()
    ctx.arc(x + cw - 26, y + 29, 7, 0, Math.PI * 2)
    ctx.fillStyle = d.online ? C.online : C.offline
    ctx.fill()
    ctx.fillStyle = C.text
    ctx.font = `700 24px ${FONT}`
    ctx.fillText(clip(ctx, d.name, cw - 40), x + 20, y + 70)
    const metrics = Object.entries(d.latest).slice(0, ch > 250 ? 4 : 2)
    metrics.forEach(([k, v], j) => {
      const my = y + 112 + j * 44
      ctx.fillStyle = C.muted
      ctx.font = `400 17px ${FONT}`
      ctx.fillText(clip(ctx, k, cw / 2 - 30), x + 20, my)
      ctx.fillStyle = C.text
      ctx.font = `700 24px ${MONO}`
      ctx.textAlign = 'right'
      ctx.fillText(clip(ctx, fmt(v), cw / 2), x + cw - 20, my)
      ctx.textAlign = 'left'
    })
    if (!metrics.length) {
      ctx.fillStyle = C.muted
      ctx.font = `400 17px ${FONT}`
      ctx.fillText('ยังไม่มีข้อมูล', x + 20, y + 112)
    }
  })
  if (devices.length > shown.length) {
    ctx.fillStyle = C.muted
    ctx.font = `400 16px ${FONT}`
    ctx.fillText(`และอีก ${devices.length - shown.length} อุปกรณ์`, 48, H - 78)
  }
  footer(ctx)
  return toBlob(canvas)
}

/** ตัวเลขทั้งหมดใน payload ล่าสุด (ข้อความที่เป็นตัวเลขก็นับ) */
export function numericFields(payload: string | null | undefined): Record<string, number> {
  if (!payload) return {}
  try {
    const obj = JSON.parse(payload) as Record<string, unknown>
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(obj ?? {})) {
      const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN
      if (Number.isFinite(n)) out[k] = n
    }
    return out
  } catch { return {} }
}

export function canShareFiles(): boolean {
  try {
    return typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [new File([new Blob()], 'x.png', { type: 'image/png' })] })
  } catch { return false }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** แชร์ผ่านเมนูแชร์ของเครื่อง (มือถือ) — ถ้าเครื่องไม่รองรับจะดาวน์โหลดไฟล์แทน */
export async function shareBlob(blob: Blob, filename: string, title: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([blob], filename, { type: 'image/png' })
  if (canShareFiles()) {
    try {
      await navigator.share({ files: [file], title, text: `${title} — terra.bs4u-tech.com` })
      return 'shared'
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled'
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

export function safeFilename(name: string): string {
  const base = name.trim().replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40) || 'terra'
  const d = new Date()
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`
  return `terra-${base}-${stamp}.png`
}
