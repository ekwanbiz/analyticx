import { useCallback, useEffect, useMemo, useState } from 'react'
import * as db from './db.js'
import { appStats } from './stats.js'
import Utama from './screens/Utama.jsx'
import View from './screens/View.jsx'
import Tetapan from './screens/Tetapan.jsx'
import TabBar from './components/TabBar.jsx'

export default function App() {
  const [tab, setTab] = useState('utama')
  const [period, setPeriod] = useState('7')
  const [settings, setSettings] = useState(db.getSettings())
  const [apps, setApps] = useState([])
  const [views, setViews] = useState({}) // { appId: [lawatan] }
  const [selected, setSelected] = useState(null)
  const [loadedAt, setLoadedAt] = useState(Date.now())
  const [status, setStatus] = useState('loading') // loading | ok | error
  const [error, setError] = useState('')

  // Muat senarai app dan lawatan dari Supabase
  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const list = await db.listApps()
      const now = Date.now()
      const rows = await Promise.all(list.map(async (a) => [a.id, settings.sample ? db.sampleViews(a.id, now) : await db.getViews(a.id, now)]))
      setApps(list)
      setViews(Object.fromEntries(rows))
      setLoadedAt(now)
      setSelected((cur) => (list.some((a) => a.id === cur) ? cur : list[0]?.id || null))
      setStatus('ok')
    } catch (e) {
      // Tidak dapat sambung (contoh: dalam pratonton Claude yang menyekat internet):
      // papar data contoh supaya app masih boleh dicuba, dengan amaran jelas.
      setError(e.message || 'Tidak dapat sambung')
      const now = Date.now()
      const list = apps.length ? apps : [{ id: 'terokamath', name: 'TerokaMath', url: 'https://terokamath.netlify.app', logo: null }]
      setApps(list)
      setViews(Object.fromEntries(list.map((a) => [a.id, db.sampleViews(a.id, now)])))
      setLoadedAt(now)
      setSelected((cur) => cur || list[0].id)
      setStatus('error')
    }
  }, [settings.sample]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load])

  const stats = useMemo(() => {
    const out = {}
    for (const a of apps) out[a.id] = appStats(views[a.id] || [], period, loadedAt)
    return out
  }, [apps, views, period, loadedAt])

  const openApp = (id) => { setSelected(id); setTab('view'); window.scrollTo(0, 0) }
  const go = (t) => { setTab(t); window.scrollTo(0, 0) }
  const changeSettings = (s) => { setSettings(s); db.saveSettings(s) }

  return (
    <>
      {status === 'error' && (
        <div role="alert" style={{ maxWidth: 480, margin: '12px auto 0', padding: '12px 16px', background: '#FFF1E8', color: '#9A3412', borderRadius: 14, fontSize: 13, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Tidak dapat sambung ke pangkalan data, jadi angka di bawah ialah <b>data contoh</b>.</span>
          <button className="text-btn" onClick={load}>Cuba lagi</button>
        </div>
      )}
      {status === 'loading' && apps.length === 0 && <p className="note" style={{ marginTop: 40 }}>Memuatkan data…</p>}
      {settings.sample && status === 'ok' && <p className="note" style={{ margin: '10px 0 -8px' }}>Mod data contoh sedang hidup (Tetapan)</p>}

      {tab === 'utama' && <Utama apps={apps} views={views} now={loadedAt} onOpen={openApp} onAdd={() => go('tetapan')} />}
      {tab === 'view' && (
        <View apps={apps} stats={stats} views={views} now={loadedAt} period={period} setPeriod={setPeriod}
          selected={selected} setSelected={setSelected} onRefresh={load} onAdd={() => go('tetapan')} />
      )}
      {tab === 'tetapan' && (
        <Tetapan apps={apps} stats={stats} onChange={load} settings={settings} onSettings={changeSettings} />
      )}
      <TabBar tab={tab} onChange={go} />
    </>
  )
}
