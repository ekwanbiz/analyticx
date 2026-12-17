import { appStats, dailyVisitors, percentChange } from '../stats.js'
import { fmt, changeText, dayShort, greeting } from '../format.js'
import { BrandLogo, Icon } from '../components/Icons.jsx'
import AppLogo from '../components/AppLogo.jsx'

export default function Utama({ apps, views, now, onOpen, onAdd }) {
  const all = apps.flatMap((a) => views[a.id] || [])
  const week = appStats(all, '7', now)
  const days = dailyVisitors(all, 7, now)
  const today = days[6]?.visitors || 0
  const vsYesterday = changeText(percentChange(today, days[5]?.visitors || 0))
  const max = Math.max(1, ...days.map((d) => d.visitors))

  const perApp = apps.map((a) => ({ app: a, s: appStats(views[a.id] || [], '7', now), t: appStats(views[a.id] || [], 'today', now) }))
  const active = perApp.filter((x) => x.s.quietDays !== null && x.s.quietDays < 2).length
  const quiet = perApp.filter((x) => x.s.quietDays === null || x.s.quietDays >= 2)
  const rising = perApp.filter((x) => x.s.change !== null && x.s.change >= 20)
  const top = [...perApp].sort((a, b) => b.t.visitors - a.t.visitors).slice(0, 3)
  const date = new Date(now).toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'short' })

  return (
    <main className="shell">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandLogo size={34} />
          <b style={{ fontSize: 17 }}>Analytic X</b>
        </div>
        <span className="muted" style={{ fontSize: 12 }}>{date}</span>
      </header>
      <h1 style={{ margin: '4px 6px 0', fontSize: 24, letterSpacing: '-0.02em' }}>{greeting(new Date(now))}, Cg. Ikhwan</h1>

      <section className="hero" aria-label="Pelawat hari ini">
        <span style={{ fontSize: 13, color: '#C9CED8' }}>Pelawat hari ini, semua app</span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span className="hero-num num">{fmt(today)}</span>
          <span style={{ fontSize: 13, fontWeight: 500, color: vsYesterday.cls === 'down' ? '#FFB08A' : '#8FE0B5' }}>{vsYesterday.text} dari semalam</span>
        </div>
        <div className="hero-bars" role="img" aria-label={`Pelawat 7 hari: ${days.map((d) => d.visitors).join(', ')}`}>
          {days.map((d, i) => <div key={d.day} className={i === 6 ? 'today' : ''} style={{ height: `${(d.visitors / max) * 100}%` }} />)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#A9B0BD' }}>
          {days.map((d) => <span key={d.day}>{dayShort(d.day)}</span>)}
        </div>
      </section>

      <section className="grid2" aria-label="Angka 7 hari">
        <div className="stat"><span>Pelawat 7 hari</span><strong className="num">{fmt(week.visitors)}</strong><span className={changeText(week.change).cls} style={{ fontSize: 12, fontWeight: 500 }}>{changeText(week.change).text}</span></div>
        <div className="stat"><span>Paparan 7 hari</span><strong className="num">{fmt(week.views)}</strong><span className="muted" style={{ fontSize: 12 }}>{week.perVisit} halaman / lawatan</span></div>
        <div className="stat"><span>Pengguna kembali</span><strong>{week.returning}%</strong><span className="muted" style={{ fontSize: 12 }}>datang lebih sekali</span></div>
        <div className="stat"><span>App aktif</span><strong>{active} / {apps.length}</strong><span className={quiet.length ? 'down' : 'up'} style={{ fontSize: 12, fontWeight: 500 }}>{quiet.length ? `${quiet.length} senyap` : 'semua aktif'}</span></div>
      </section>

      {(quiet.length > 0 || rising.length > 0) && (
        <section aria-labelledby="h-att" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 id="h-att" className="section-title">Perlu perhatian</h2>
          {quiet.map(({ app, s }) => (
            <button key={app.id} className="alert warn" onClick={() => onOpen(app.id)}>
              <AppLogo app={app} size={36} radius={10} />
              <span className="item-text"><b>{app.name} tiada pelawat {s.quietDays === null ? 'lagi' : `${s.quietDays} hari`}</b><small>Semak kod penjejak atau link app</small></span>
              <Icon name="chev" size={16} color="#5B6178" />
            </button>
          ))}
          {rising.map(({ app, s }) => (
            <button key={app.id} className="alert" onClick={() => onOpen(app.id)}>
              <AppLogo app={app} size={36} radius={10} />
              <span className="item-text"><b>{app.name} naik {s.change}% minggu ini</b><small>Sumber utama: {s.sources[0]?.name || '-'}</small></span>
              <Icon name="chev" size={16} color="#5B6178" />
            </button>
          ))}
        </section>
      )}

      <section aria-labelledby="h-top" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 id="h-top" className="section-title">App paling ramai hari ini</h2>
        <div className="list">
          {top.map(({ app, t }) => (
            <button key={app.id} className="item" style={{ width: '100%', border: 0, background: 'none', textAlign: 'left' }} onClick={() => onOpen(app.id)}>
              <AppLogo app={app} size={32} radius={9} />
              <span className="item-text"><b>{app.name}</b></span>
              <b className="num">{fmt(t.visitors)}</b>
            </button>
          ))}
          <button className="item text-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={onAdd}>+ Tambah app</button>
        </div>
      </section>
    </main>
  )
}
