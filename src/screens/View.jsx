import { fmt, changeText, dateShort } from '../format.js'
import { Icon } from '../components/Icons.jsx'
import AppLogo from '../components/AppLogo.jsx'
import Sparkline from '../components/Sparkline.jsx'

const PERIODS = [['today', 'Hari ini'], ['7', '7 hari'], ['30', '30 hari']]
const SRC_COLORS = ['#5B4FE0', '#4C8DF6', '#2FB79A', '#F5B544', '#C9C6F2']
const DEV_COLORS = ['#6E66F0', '#3A4160', '#C9CCDA']

export default function View({ apps, stats, period, setPeriod, selected, setSelected, onRefresh, onAdd }) {
  const app = apps.find((a) => a.id === selected) || apps[0]
  const s = app ? stats[app.id] : null

  return (
    <main className="shell">
      <header className="head">
        <span className="head-icon"><Icon name="grid" size={24} color="#fff" /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1>View</h1>
          <p>Ringkasan prestasi app anda</p>
        </div>
        <button className="icon-btn" aria-label="Muat semula data" onClick={onRefresh}><Icon name="refresh" /></button>
      </header>

      <div className="seg" role="group" aria-label="Tempoh">
        {PERIODS.map(([id, label]) => (
          <button key={id} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>
        ))}
      </div>

      <section className="tiles" aria-label="Semua app">
        {apps.map((a) => {
          const st = stats[a.id]
          const ch = changeText(st.change)
          const line = st.quietDays === null || st.quietDays >= 2 ? '#F07A2A' : st.change >= 0 ? '#4C45D6' : '#8A90A8'
          return (
            <button key={a.id} className="tile" aria-pressed={a.id === app?.id} onClick={() => setSelected(a.id)}>
              <AppLogo app={a} size={40} />
              <span className="tile-body">
                <span className="tile-name">{a.name}</span>
                <span className="tile-num num">{fmt(st.visitors)}</span>
                <span className="tile-foot"><span className={ch.cls}>{ch.text}</span><Sparkline values={st.daily.map((d) => d.visitors)} color={line} /></span>
              </span>
            </button>
          )
        })}
        <button className="tile tile-add" onClick={onAdd}>+ Tambah app</button>
      </section>

      {app && s && <Detail app={app} s={s} />}
    </main>
  )
}

function Detail({ app, s }) {
  const max = Math.max(1, ...s.daily.map((d) => d.visitors))
  const step = Math.max(1, Math.ceil((max * 1.1) / 3))
  const top = s.pages[0]?.n || 1
  let acc = 0
  const donut = s.sources.map((x, i) => { const a = acc; acc += x.pct; return `${SRC_COLORS[i]} ${a}% ${acc}%` }).join(', ')
  const kpis = [
    ['Pelawat unik', fmt(s.visitors), 'users', '#E3F7EF', '#14935F'],
    ['Paparan', fmt(s.views), 'eye', '#E6EEFF', '#3B6FE0'],
    ['Halaman / lawatan', s.perVisit, 'layers', '#EEEDFD', '#5B4FE0'],
    ['Pengguna kembali', `${s.returning}%`, 'repeat', '#FFF0E3', '#E06A16'],
  ]
  const first = s.daily[0]?.day, last = s.daily[s.daily.length - 1]?.day, mid = s.daily[7]?.day

  return (
    <section className="detail" aria-labelledby="h-det">
      <div className="detail-top">
        <AppLogo app={app} size={52} radius={15} ring />
        <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <small>Butiran</small>
          <h2 id="h-det">{app.name}</h2>
          <a href={app.url} target="_blank" rel="noopener noreferrer">{app.url.replace(/^https?:\/\//, '')}<Icon name="ext" size={12} stroke={2.2} /></a>
        </div>
        <a className="detail-go" href={app.url} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${app.name}`}><Icon name="chev" size={18} color="#fff" stroke={2.2} /></a>
      </div>

      <div className="detail-body">
        <div className="kpis">
          {kpis.map(([label, val, icon, bg, ink]) => (
            <div key={label} className="kpi">
              <span className="kpi-chip" style={{ background: bg, color: ink }}><Icon name={icon} size={15} /></span>
              <span className="kpi-label">{label}</span>
              <span className="kpi-val num">{val}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="row-head"><h3>Pelawat harian</h3>{first && <span className="chip">{dateShort(first)} – {dateShort(last)}</span>}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <div className="yaxis" aria-hidden="true"><span>{step * 3}</span><span>{step * 2}</span><span>{step}</span><span>0</span></div>
            <div className="bars" role="img" aria-label={`Pelawat harian 14 hari: ${s.daily.map((d) => d.visitors).join(', ')}`}>
              {s.daily.map((d, i) => <div key={d.day} className={i === s.daily.length - 1 ? 'today' : ''} style={{ height: `${(d.visitors / (step * 3)) * 100}%` }} />)}
            </div>
          </div>
          {first && <div className="xaxis"><span>{dateShort(first)}</span><span>{dateShort(mid)}</span><span>{dateShort(last)}</span></div>}
        </div>

        <div className="two">
          <div className="card">
            <h3 style={{ fontSize: 13 }}>Halaman paling dibuka</h3>
            {s.pages.length === 0 && <p className="muted" style={{ fontSize: 12, margin: 0 }}>Tiada lawatan dalam tempoh ini.</p>}
            {s.pages.map((p) => (
              <div key={p.name} className="list-item">
                <div className="list-row"><span>{p.name}</span><span className="num" style={{ color: '#3A4160' }}>{fmt(p.n)}</span></div>
                <div className="meter"><div style={{ width: `${(p.n / top) * 100}%` }} /></div>
              </div>
            ))}
          </div>

          <div className="stack">
            <div className="card">
              <h3 style={{ fontSize: 13 }}>Datang dari mana</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="donut" role="img" aria-label={s.sources.map((x) => `${x.name} ${x.pct}%`).join(', ')}
                  style={{ background: s.sources.length ? `conic-gradient(${donut}, #EEF0F6 ${acc}% 100%)` : '#EEF0F6' }}>
                  <div>{s.sources.length}<br /><span style={{ fontSize: 8, fontWeight: 500, color: '#6B7190' }}>sumber</span></div>
                </div>
                <div className="legend">
                  {s.sources.map((x, i) => (
                    <div key={x.name}><span className="dot" style={{ background: SRC_COLORS[i] }} /><span style={{ flex: 1, color: '#3A4160' }}>{x.name}</span><b>{x.pct}%</b></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 13 }}>Peranti</h3>
              <div className="split" role="img" aria-label={s.devices.map((d) => `${d.name} ${d.pct}%`).join(', ')}>
                {s.devices.map((d, i) => <div key={d.name} style={{ width: `${d.pct}%`, background: DEV_COLORS[i] }} />)}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px', fontSize: 10, color: '#3A4160' }}>
                {s.devices.map((d) => <span key={d.name}>{d.name} {d.pct}%</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
