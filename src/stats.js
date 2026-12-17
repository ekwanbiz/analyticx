// Kira semua angka dashboard daripada senarai rekod lawatan (pageview).
// Satu rekod = { app, path, source, device, visitor, ts } . ts = masa (milisaat).
// Fungsi di sini tidak tahu dari mana data datang (pelayar atau Supabase).

const DAY = 24 * 60 * 60 * 1000

export function startOfDay(ts) {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Julat masa untuk tempoh dipilih, dan julat sebelumnya (untuk banding naik/turun).
// period: 'today' | '7' | '30' | 'd:<ts>' (satu hari dipilih dari kalendar)
export function periodRange(period, now = Date.now()) {
  if (String(period).startsWith('d:')) {
    const from = startOfDay(Number(period.slice(2)))
    return { from, to: Math.min(from + DAY, now), prevFrom: from - DAY, prevTo: from, days: 1 }
  }
  const today = startOfDay(now)
  const days = period === 'today' ? 1 : Number(period)
  const from = today - (days - 1) * DAY
  const to = now
  const prevFrom = from - days * DAY
  return { from, to, prevFrom, prevTo: from, days }
}

export function inRange(views, from, to) {
  return views.filter((v) => v.ts >= from && v.ts < to)
}

export function uniqueVisitors(views) {
  return new Set(views.map((v) => v.visitor)).size
}

// Peratus pelawat yang datang lebih daripada satu hari dalam julat.
export function returningRate(views) {
  const days = new Map()
  for (const v of views) {
    const set = days.get(v.visitor) || new Set()
    set.add(startOfDay(v.ts))
    days.set(v.visitor, set)
  }
  if (days.size === 0) return 0
  let back = 0
  for (const s of days.values()) if (s.size > 1) back++
  return Math.round((back / days.size) * 100)
}

// Perubahan peratus. Tiada data sebelum = null (jangan tunjuk angka palsu).
export function percentChange(now, before) {
  if (!before) return now ? null : 0
  return Math.round(((now - before) / before) * 100)
}

export function countBy(views, key, limit = 5) {
  const m = new Map()
  for (const v of views) m.set(v[key], (m.get(v[key]) || 0) + 1)
  const total = views.length || 1
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, n]) => ({ name, n, pct: Math.round((n / total) * 100) }))
}

// Pelawat unik setiap hari untuk N hari terakhir (paling lama dahulu).
export function dailyVisitors(views, days, now = Date.now()) {
  const today = startOfDay(now)
  const out = []
  for (let i = days - 1; i >= 0; i--) {
    const from = today - i * DAY
    out.push({ day: from, visitors: uniqueVisitors(inRange(views, from, from + DAY)) })
  }
  return out
}

export function appStats(views, period, now = Date.now()) {
  const r = periodRange(period, now)
  const cur = inRange(views, r.from, r.to)
  const prev = inRange(views, r.prevFrom, r.prevTo)
  const visitors = uniqueVisitors(cur)
  const lastView = views.reduce((m, v) => Math.max(m, v.ts), 0)
  return {
    visitors,
    views: cur.length,
    change: percentChange(visitors, uniqueVisitors(prev)),
    perVisit: visitors ? +(cur.length / visitors).toFixed(1) : 0,
    returning: returningRate(cur),
    pages: countBy(cur, 'path', 5),
    sources: countBy(cur, 'source', 5),
    devices: countBy(cur, 'device', 3),
    daily: dailyVisitors(views, 14, now),
    lastView,
    quietDays: lastView ? Math.floor((startOfDay(now) - startOfDay(lastView)) / DAY) : null,
  }
}

// Pelawat unik setiap tarikh dalam satu bulan (month: 0-11). Untuk kalendar.
export function monthDays(views, year, month) {
  const n = new Date(year, month + 1, 0).getDate()
  const counts = new Map()
  for (const v of views) {
    const d = new Date(v.ts)
    if (d.getFullYear() !== year || d.getMonth() !== month) continue
    const k = d.getDate()
    const set = counts.get(k) || new Set()
    set.add(v.visitor); counts.set(k, set)
  }
  const out = []
  for (let i = 1; i <= n; i++) out.push({ day: new Date(year, month, i).getTime(), date: i, visitors: counts.get(i)?.size || 0 })
  return out
}
