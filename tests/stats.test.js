import { describe, it, expect } from 'vitest'
import { appStats, percentChange, returningRate, countBy, periodRange, dailyVisitors, monthDays } from '../src/stats.js'
import { sampleViews, slugify, trackerSnippet } from '../src/db.js'

const NOW = new Date('2026-12-17T14:00:00').getTime()
const H = 60 * 60 * 1000, D = 24 * H
const v = (visitor, ts, extra = {}) => ({ app: 'x', path: '/', source: 'Terus', device: 'Telefon', visitor, ts, ...extra })

describe('stats', () => {
  it('percentChange: tiada data lepas = null, bukan angka palsu', () => {
    expect(percentChange(10, 0)).toBe(null)
    expect(percentChange(0, 0)).toBe(0)
    expect(percentChange(150, 100)).toBe(50)
    expect(percentChange(50, 100)).toBe(-50)
  })

  it('periodRange hari ini bermula tengah malam', () => {
    const r = periodRange('today', NOW)
    expect(new Date(r.from).getHours()).toBe(0)
    expect(r.prevTo).toBe(r.from)
    expect(r.from - r.prevFrom).toBe(D)
  })

  it('pelawat unik & paparan dikira betul untuk 7 hari', () => {
    const views = [v('a', NOW - H), v('a', NOW - 2 * H), v('b', NOW - 3 * D), v('c', NOW - 20 * D)]
    const s = appStats(views, '7', NOW)
    expect(s.visitors).toBe(2)
    expect(s.views).toBe(3)
    expect(s.perVisit).toBe(1.5)
  })

  it('pengguna kembali = datang pada lebih satu hari', () => {
    const views = [v('a', NOW - H), v('a', NOW - 2 * D), v('b', NOW - H), v('b', NOW - 2 * H)]
    expect(returningRate(views)).toBe(50)
    expect(returningRate([])).toBe(0)
  })

  it('countBy menyusun ikut paling banyak', () => {
    const views = [v('a', 1, { path: '/x' }), v('b', 2, { path: '/y' }), v('c', 3, { path: '/y' })]
    expect(countBy(views, 'path')[0]).toEqual({ name: '/y', n: 2, pct: 67 })
  })

  it('app tanpa data: tiada ralat, quietDays null', () => {
    const s = appStats([], '30', NOW)
    expect(s.visitors).toBe(0)
    expect(s.quietDays).toBe(null)
    expect(s.daily).toHaveLength(14)
  })

  it('dailyVisitors pulangkan 7 hari, hari ini terakhir', () => {
    const d = dailyVisitors([v('a', NOW - H)], 7, NOW)
    expect(d).toHaveLength(7)
    expect(d[6].visitors).toBe(1)
  })
})

describe('db', () => {
  it('data contoh TerokaMath konsisten dan tidak melepasi masa kini', () => {
    const a = sampleViews('terokamath', NOW), b = sampleViews('terokamath', NOW)
    expect(a.length).toBe(b.length)
    expect(a.length).toBeGreaterThan(1000)
    expect(Math.max(...a.map((x) => x.ts))).toBeLessThanOrEqual(NOW)
  })
  it('slugify', () => {
    expect(slugify('Bank Soalan Matematik!')).toBe('bank-soalan-matematik')
    expect(slugify('***')).toBe('app')
  })
  it('kod penjejak mengandungi id app', () => {
    expect(trackerSnippet('terokamath')).toContain('data-app="terokamath"')
  })
})

describe('stress', () => {
  it('kira 50,000 lawatan bawah 1 saat', () => {
    const many = Array.from({ length: 50000 }, (_, i) => v(`u${i % 5000}`, NOW - (i % 30) * D - H))
    const t = performance.now()
    appStats(many, '30', NOW)
    expect(performance.now() - t).toBeLessThan(1000)
  })
})

describe('kalendar', () => {
  it('period d:<ts> kira satu hari sahaja', () => {
    const day = new Date(2026, 11, 10).getTime()
    const now = new Date(2026, 11, 17, 12).getTime()
    const v = (ts, visitor) => ({ ts, visitor, path: '/', source: 'Terus', device: 'Telefon' })
    const views = [v(day + 1000, 'a'), v(day + 2000, 'a'), v(day + 3000, 'b'), v(day - 1000, 'c'), v(day + 86400000 + 5, 'd')]
    const s = appStats(views, `d:${day}`, now)
    expect(s.visitors).toBe(2)
    expect(s.views).toBe(3)
  })
  it('monthDays beri setiap tarikh dengan pelawat unik', () => {
    const v = (d, visitor) => ({ ts: new Date(2026, 11, d, 9).getTime(), visitor })
    const days = monthDays([v(1, 'a'), v(1, 'a'), v(1, 'b'), v(31, 'c'), { ts: new Date(2026, 10, 30).getTime(), visitor: 'x' }], 2026, 11)
    expect(days).toHaveLength(31)
    expect(days[0].visitors).toBe(2)
    expect(days[30].visitors).toBe(1)
    expect(days[14].visitors).toBe(0)
  })
})
