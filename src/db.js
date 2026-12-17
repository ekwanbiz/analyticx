// Semua bacaan dan simpanan data melalui fail ini sahaja.
// App & lawatan: Supabase (REST). Tetapan: localStorage dalam pelayar.

import { SUPABASE_URL, SUPABASE_KEY, HUB_URL } from './config.js'

const KEY_SETTINGS = 'ax_settings'
const DAY = 24 * 60 * 60 * 1000
const HEADERS = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* pelayar sekat simpanan */ }
}

async function api(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...options, headers: { ...HEADERS, ...(options.headers || {}) } })
  if (!res.ok) throw new Error(`Pelayan menolak (${res.status})`)
  return res.status === 204 ? null : res.json()
}

// ---------- App ----------
export function slugify(name) {
  return name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'app'
}
export async function listApps() {
  return api('ax_apps?select=id,name,url,logo,created_at&hidden=eq.false&order=created_at.asc')
}
export async function addApp({ name, url, logo }, existing = []) {
  let id = slugify(name)
  while (existing.some((a) => a.id === id)) id = `${id.slice(0, 57)}-${Math.floor(Math.random() * 90 + 10)}`
  const row = { id, name: name.trim(), url: url.trim(), logo: logo || null }
  await api('ax_apps', { method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'return=minimal' } })
  return row
}
export async function removeApp(id) {
  await api('rpc/ax_hide_app', { method: 'POST', body: JSON.stringify({ p_id: id }) })
}
export function trackerSnippet(id, host = HUB_URL) {
  return `<script defer src="${host}/t.js" data-app="${id}"></script>`
}

// ---------- Tetapan ----------
export function getSettings() { return read(KEY_SETTINGS, { weekly: true, quiet: true, spike: false, sample: false }) }
export function saveSettings(s) { write(KEY_SETTINGS, s) }

// ---------- Data lawatan (CONTOH) ----------
// Jana lawatan palsu yang konsisten untuk 90 hari supaya skrin ada isi.
function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}
function pick(r, list) {
  let x = r() * list.reduce((t, [, w]) => t + w, 0)
  for (const [v, w] of list) { if ((x -= w) < 0) return v }
  return list[0][0]
}

const SAMPLE_SHAPE = {
  terokamath: {
    base: 55,
    paths: [['/bab/pecahan', 30], ['/bab/integer', 22], ['/', 18], ['/kuiz', 12], ['/bab/nisbah', 8]],
  },
}
const SOURCES = [['WhatsApp', 38], ['TikTok', 27], ['Terus', 18], ['Threads', 11], ['Google', 6]]
const DEVICES = [['Telefon', 71], ['Komputer', 24], ['Tablet', 5]]

export function sampleViews(appId, now = Date.now()) {
  const shape = SAMPLE_SHAPE[appId] || { base: 20, paths: [['/', 1]] }
  const r = rng([...appId].reduce((h, c) => h * 31 + c.charCodeAt(0), 7))
  const out = []
  const today = new Date(now); today.setHours(0, 0, 0, 0)
  for (let d = 89; d >= 0; d--) {
    const dayStart = today.getTime() - d * DAY
    const dow = new Date(dayStart).getDay()
    const weekend = dow === 0 || dow === 6 ? 0.45 : 1
    const spike = d === 6 ? 2.4 : 1 // contoh hari post TikTok
    const growth = 1 + (89 - d) / 200
    const visitors = Math.round(shape.base * weekend * spike * growth * (0.85 + r() * 0.3))
    for (let i = 0; i < visitors; i++) {
      // 45% pelawat ialah pelawat lama (dari kumpulan kecil), selebihnya baharu
      const visitor = r() < 0.45 ? `v${Math.floor(r() * 150)}` : `n${d}-${i}`
      const pages = 1 + Math.floor(r() * 5)
      // Hari ini: lawatan hanya sehingga masa sekarang (supaya angka hari ini tidak kosong)
      const hoursSoFar = d === 0 ? Math.max(0.5, (now - dayStart) / 3600000) : 24
      const startHour = d === 0 ? r() * hoursSoFar * 0.98 : 6 + r() * 16
      const source = pick(r, SOURCES)
      const device = pick(r, DEVICES)
      for (let p = 0; p < pages; p++) {
        const ts = dayStart + (startHour + p * 0.05) * 60 * 60 * 1000
        if (ts > now) break
        out.push({ app: appId, path: pick(r, shape.paths), source, device, visitor, ts })
      }
    }
  }
  return out
}

// Lawatan sebenar 90 hari terakhir, diambil 1000 baris setiap kali (had pelayan).
export async function getViews(appId, now = Date.now()) {
  const since = new Date(now - 90 * DAY).toISOString()
  const out = []
  for (let offset = 0; offset < 200000; offset += 1000) {
    const rows = await api(`ax_pageviews?select=path,source,device,visitor,ts&app_id=eq.${encodeURIComponent(appId)}&ts=gte.${since}&order=ts.asc&limit=1000&offset=${offset}`)
    for (const r of rows) out.push({ app: appId, path: r.path, source: r.source, device: r.device, visitor: r.visitor, ts: Date.parse(r.ts) })
    if (rows.length < 1000) break
  }
  return out
}
