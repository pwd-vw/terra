// TERRA IoT SaaS — Cloudflare Worker
// Auth: delegated to auth.bs4u-tech.com (bs4u-auth)
// Session: read bs4u_session JWT (Domain=.bs4u-tech.com, issued by bs4u-auth)

export interface Env {
  ASSETS: Fetcher
  DB: D1Database
  R2: R2Bucket
  JWT_SECRET: string
  INTER_SERVICE_KEY: string
}

// ─── Crypto helpers ───────────────────────────────────────────────────────────
const enc = new TextEncoder()
const dec = new TextDecoder()

function b64url(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function fromb64url(s: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(
    atob(s.replace(/-/g, '+').replace(/_/g, '/')),
    c => c.charCodeAt(0)
  ) as Uint8Array<ArrayBuffer>
}

async function hmacKey(secret: string, usage: ('sign' | 'verify')[]) {
  return crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, usage
  )
}

async function jwtVerify(token: string, secret: string): Promise<Record<string, unknown> | null> {
  try {
    const [h, b, s] = token.split('.')
    if (!h || !b || !s) return null
    const key = await hmacKey(secret, ['verify'])
    const ok = await crypto.subtle.verify('HMAC', key, fromb64url(s), enc.encode(`${h}.${b}`))
    if (!ok) return null
    const payload = JSON.parse(dec.decode(fromb64url(b))) as Record<string, unknown>
    if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch { return null }
}

function generateApiKey(): string {
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  return 'trk_' + b64url(bytes.buffer).replace(/[^a-zA-Z0-9]/g, 'x').slice(0, 32)
}

// ─── Cookie / response helpers ────────────────────────────────────────────────
const SESSION_COOKIE = 'bs4u_session'

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') ?? ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k.trim() === name) return v.join('=')
  }
  return null
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// ─── Session ──────────────────────────────────────────────────────────────────
interface SessionUser {
  id: string; email: string; name: string; avatar_url: string
  role: string; onboarded: boolean; admin_scopes: string[]
}

async function requireSession(request: Request, env: Env): Promise<SessionUser | null> {
  const token = getCookie(request, SESSION_COOKIE)
  if (!token) return null
  const p = await jwtVerify(token, env.JWT_SECRET)
  if (!p?.sub) return null
  return {
    id:         p.sub as string,
    email:      p.email as string,
    name:       p.name as string,
    avatar_url: p.avatar_url as string,
    role:       (p.role as string) ?? 'free',
    onboarded:  p.onboarded === true,
    admin_scopes: Array.isArray(p.admin_scopes) ? p.admin_scopes as string[] : [],
  }
}

// CMS admin gate — true if this user manages terra's CMS specifically
// (platform-wide super_admin, or granted the 'terra' scope in bs4u-auth).
function isCmsAdmin(user: SessionUser): boolean {
  return user.role === 'super_admin' || user.admin_scopes.includes('terra')
}

async function requireCmsAdmin(request: Request, env: Env): Promise<SessionUser | null> {
  const user = await requireSession(request, env)
  if (!user || !isCmsAdmin(user)) return null
  return user
}

// ─── API handlers ─────────────────────────────────────────────────────────────
async function handleAPI(request: Request, env: Env, url: URL, path: string): Promise<Response> {
  const method = request.method

  // ── Public: share feed (no auth) ─────────────────────────────────────────────
  if (path.startsWith('/api/share/') && method === 'GET') {
    const token = path.slice('/api/share/'.length)
    if (!token) return json({ error: 'Not found' }, 404)
    const dev = await env.DB.prepare(
      'SELECT id, name, device_type, description, last_seen FROM devices WHERE share_token = ?'
    ).bind(token).first<{ id: string; name: string; device_type: string; description: string; last_seen: string | null }>()
    if (!dev) return json({ error: 'Not found' }, 404)
    const { results } = await env.DB.prepare(
      'SELECT id, payload, received_at FROM telemetry WHERE device_id = ? ORDER BY received_at DESC LIMIT 200'
    ).bind(dev.id).all()
    return json({ device: dev, data: results })
  }

  // ── Internal: admin stats for bs4u-auth Super Admin panel ────────────────────
  if (path === '/api/admin/users-stats' && method === 'GET') {
    const key = request.headers.get('X-Internal-Key')
    if (!key || key !== env.INTER_SERVICE_KEY) return json({ error: 'Forbidden' }, 403)

    type StatRow = { user_id: string; device_count: number; telemetry_count: number; payload_bytes: number }
    const { results } = await env.DB.prepare(`
      SELECT d.user_id,
             COUNT(DISTINCT d.id) AS device_count,
             COUNT(t.id)          AS telemetry_count,
             COALESCE(SUM(LENGTH(t.payload)), 0) AS payload_bytes
      FROM devices d
      LEFT JOIN telemetry t ON t.device_id = d.id
      GROUP BY d.user_id
    `).all<StatRow>()

    const perUser: Record<string, { device_count: number; telemetry_count: number; payload_bytes: number }> = {}
    let totalDevices = 0, totalTelemetry = 0, totalPayloadBytes = 0
    for (const r of results) {
      perUser[r.user_id] = { device_count: r.device_count, telemetry_count: r.telemetry_count, payload_bytes: r.payload_bytes }
      totalDevices     += r.device_count
      totalTelemetry   += r.telemetry_count
      totalPayloadBytes += r.payload_bytes
    }
    return json({ per_user: perUser, aggregate: { total_devices: totalDevices, total_telemetry: totalTelemetry, total_payload_bytes: totalPayloadBytes } })
  }

  // ── Ingest: device API key auth ───────────────────────────────────────────────
  if (path === '/api/ingest' && method === 'POST') {
    const apiKey = request.headers.get('X-API-Key')
    if (!apiKey) return json({ error: 'Missing X-API-Key' }, 401)
    const device = await env.DB.prepare('SELECT id FROM devices WHERE api_key = ?')
      .bind(apiKey).first<{ id: string }>()
    if (!device) return json({ error: 'Invalid API key' }, 401)

    const recent = await env.DB.prepare(
      `SELECT COUNT(*) as cnt FROM telemetry WHERE device_id = ? AND received_at > datetime('now', '-60 seconds')`
    ).bind(device.id).first<{ cnt: number }>()
    if (recent && recent.cnt >= 20) return json({ error: 'Rate limit exceeded' }, 429)

    let payload: unknown
    try { payload = await request.json() } catch { return json({ error: 'Invalid JSON body' }, 400) }

    const now = new Date().toISOString()
    await env.DB.batch([
      env.DB.prepare('INSERT INTO telemetry (device_id, payload, received_at) VALUES (?, ?, ?)')
        .bind(device.id, JSON.stringify(payload), now),
      env.DB.prepare('UPDATE devices SET last_seen = ? WHERE id = ?').bind(now, device.id),
    ])
    return json({ ok: true, received_at: now })
  }

  // ── All routes below require session ──────────────────────────────────────────
  const user = await requireSession(request, env)
  if (!user) return json({ error: 'Unauthorized' }, 401)

  // GET /api/me
  if (path === '/api/me' && method === 'GET') {
    return json({ id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url, role: user.role, onboarded: user.onboarded, admin_scopes: user.admin_scopes })
  }

  // GET /api/alerts/status
  if (path === '/api/alerts/status' && method === 'GET') {
    type AlertRow = { device_id: string; field: string; operator: string; threshold: number; last_payload: string | null }
    const { results: rules } = await env.DB.prepare(
      // devices ไม่มีคอลัมน์ last_payload — ดึง payload ล่าสุดจาก telemetry (แบบเดียวกับ GET /api/devices)
      `SELECT ar.device_id, ar.field, ar.operator, ar.threshold,
              (SELECT t.payload FROM telemetry t WHERE t.device_id = d.id ORDER BY t.received_at DESC LIMIT 1) AS last_payload
       FROM alert_rules ar JOIN devices d ON d.id = ar.device_id WHERE d.user_id = ?`
    ).bind(user.id).all() as { results: AlertRow[] }
    const triggered: Record<string, boolean> = {}
    for (const rule of rules) {
      if (triggered[rule.device_id]) continue
      if (!rule.last_payload) continue
      try {
        const p = JSON.parse(rule.last_payload) as Record<string, unknown>
        const val = p[rule.field]
        if (typeof val !== 'number') continue
        if (rule.operator === '>' && val > rule.threshold) triggered[rule.device_id] = true
        if (rule.operator === '<' && val < rule.threshold) triggered[rule.device_id] = true
        if (rule.operator === '>=' && val >= rule.threshold) triggered[rule.device_id] = true
        if (rule.operator === '<=' && val <= rule.threshold) triggered[rule.device_id] = true
      } catch { /* skip */ }
    }
    return json(triggered)
  }

  // /api/devices  (list / create)
  if (path === '/api/devices') {
    if (method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT d.id, d.name, d.device_type, d.description, d.last_seen, d.created_at,
                (SELECT t.payload FROM telemetry t WHERE t.device_id = d.id ORDER BY t.received_at DESC LIMIT 1) AS last_payload
         FROM devices d WHERE d.user_id = ? ORDER BY d.created_at DESC`
      ).bind(user.id).all()
      return json(results)
    }
    if (method === 'POST') {
      let body: { name?: string; device_type?: string; description?: string }
      try { body = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
      if (!body.name?.trim()) return json({ error: 'name is required' }, 400)
      const id = crypto.randomUUID()
      const apiKey = generateApiKey()
      await env.DB.prepare(
        'INSERT INTO devices (id, user_id, name, device_type, api_key, description) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(id, user.id, body.name.trim(), body.device_type ?? 'generic', apiKey, body.description?.trim() ?? '').run()
      return json({ id, name: body.name.trim(), device_type: body.device_type ?? 'generic', api_key: apiKey, description: body.description ?? '', last_seen: null, created_at: new Date().toISOString() }, 201)
    }
  }

  // /api/devices/:id[/sub]
  const devMatch = path.match(/^\/api\/devices\/([^/]+)(\/(.+))?$/)
  if (devMatch) {
    const deviceId = devMatch[1]
    const sub = devMatch[3] ?? ''

    type DeviceRow = { id: string; name: string; device_type: string; api_key: string; description: string; last_seen: string | null; created_at: string; share_token: string | null }
    const device = await env.DB.prepare('SELECT * FROM devices WHERE id = ? AND user_id = ?')
      .bind(deviceId, user.id).first<DeviceRow>()
    if (!device) return json({ error: 'Device not found' }, 404)

    if (method === 'GET' && !sub) return json(device)

    if (method === 'PUT' && !sub) {
      let body: { name?: string; device_type?: string; description?: string }
      try { body = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
      await env.DB.prepare('UPDATE devices SET name = ?, device_type = ?, description = ? WHERE id = ?')
        .bind(body.name ?? device.name, body.device_type ?? device.device_type, body.description ?? device.description, deviceId).run()
      return json({ ok: true })
    }

    if (method === 'DELETE' && !sub) {
      await env.DB.prepare('DELETE FROM devices WHERE id = ?').bind(deviceId).run()
      return json({ ok: true })
    }

    if (method === 'POST' && sub === 'regen-key') {
      const newKey = generateApiKey()
      await env.DB.prepare('UPDATE devices SET api_key = ? WHERE id = ?').bind(newKey, deviceId).run()
      return json({ api_key: newKey })
    }

    if (method === 'GET' && sub === 'telemetry') {
      const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '200'), 500)
      const since = url.searchParams.get('since')
      const sinceMap: Record<string, string> = { '1h': '-1 hours', '6h': '-6 hours', '24h': '-24 hours', '7d': '-7 days' }
      const sinceExpr = sinceMap[since ?? '']
      const { results } = sinceExpr
        ? await env.DB.prepare(`SELECT id, payload, received_at FROM telemetry WHERE device_id = ? AND received_at > datetime('now', ?) ORDER BY received_at DESC LIMIT ?`).bind(deviceId, sinceExpr, limit).all()
        : await env.DB.prepare(`SELECT id, payload, received_at FROM telemetry WHERE device_id = ? ORDER BY received_at DESC LIMIT ?`).bind(deviceId, limit).all()
      return json({ device_id: deviceId, data: results, limit })
    }

    if (method === 'GET' && sub === 'export') {
      const since = url.searchParams.get('since')
      const sinceMap: Record<string, string> = { '1h': '-1 hours', '6h': '-6 hours', '24h': '-24 hours', '7d': '-7 days' }
      const sinceExpr = sinceMap[since ?? '']
      const { results: rows } = sinceExpr
        ? await env.DB.prepare(`SELECT payload, received_at FROM telemetry WHERE device_id = ? AND received_at > datetime('now', ?) ORDER BY received_at ASC LIMIT 5000`).bind(deviceId, sinceExpr).all() as { results: { payload: string; received_at: string }[] }
        : await env.DB.prepare(`SELECT payload, received_at FROM telemetry WHERE device_id = ? ORDER BY received_at ASC LIMIT 5000`).bind(deviceId).all() as { results: { payload: string; received_at: string }[] }
      const allKeys = new Set<string>(['received_at'])
      for (const r of rows) {
        try { const o = JSON.parse(r.payload); if (o && typeof o === 'object') Object.keys(o).forEach(k => allKeys.add(k)) } catch { /* skip */ }
      }
      const keys = [...allKeys]
      const lines = [keys.join(',')]
      for (const r of rows) {
        let parsed: Record<string, unknown> = {}
        try { parsed = JSON.parse(r.payload) as Record<string, unknown> } catch { /* skip */ }
        lines.push(keys.map(k => k === 'received_at' ? r.received_at : String(parsed[k] ?? '')).join(','))
      }
      return new Response(lines.join('\n'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="terra-${deviceId.slice(0, 8)}.csv"`,
        },
      })
    }

    if (method === 'GET' && sub === 'alert-rules') {
      const { results } = await env.DB.prepare(
        `SELECT id, field, operator, threshold, created_at FROM alert_rules WHERE device_id = ? ORDER BY created_at ASC`
      ).bind(deviceId).all()
      return json(results)
    }

    if (method === 'POST' && sub === 'alert-rules') {
      let body: { field?: string; operator?: string; threshold?: number }
      try { body = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
      if (!body.field?.trim() || !body.operator || body.threshold === undefined) {
        return json({ error: 'field, operator, threshold required' }, 400)
      }
      if (!['>', '<', '>=', '<='].includes(body.operator)) return json({ error: 'Invalid operator' }, 400)
      const id = crypto.randomUUID()
      await env.DB.prepare(
        `INSERT INTO alert_rules (id, device_id, field, operator, threshold) VALUES (?, ?, ?, ?, ?)`
      ).bind(id, deviceId, body.field.trim(), body.operator, body.threshold).run()
      return json({ id, field: body.field.trim(), operator: body.operator, threshold: body.threshold, created_at: new Date().toISOString() }, 201)
    }

    const ruleMatch = sub.match(/^alert-rules\/([^/]+)$/)
    if (method === 'DELETE' && ruleMatch) {
      await env.DB.prepare(`DELETE FROM alert_rules WHERE id = ? AND device_id = ?`).bind(ruleMatch[1], deviceId).run()
      return json({ ok: true })
    }

    if (method === 'POST' && sub === 'share') {
      const token = b64url(crypto.getRandomValues(new Uint8Array(24)).buffer as ArrayBuffer).replace(/[^a-zA-Z0-9]/g, 'x').slice(0, 32)
      await env.DB.prepare(`UPDATE devices SET share_token = ? WHERE id = ?`).bind(token, deviceId).run()
      return json({ share_token: token })
    }

    if (method === 'DELETE' && sub === 'share') {
      await env.DB.prepare(`UPDATE devices SET share_token = NULL WHERE id = ?`).bind(deviceId).run()
      return json({ ok: true })
    }
  }

  return json({ error: 'Not found' }, 404)
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname
    if (path.startsWith('/api/')) return handleAPI(request, env, url, path)
    return env.ASSETS.fetch(request)
  },

  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    await env.DB.prepare(
      `DELETE FROM telemetry WHERE received_at < datetime('now', '-7 days')`
    ).run()
  },
}
