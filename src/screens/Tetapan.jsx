import { useState } from 'react'
import * as db from '../db.js'
import AppLogo from '../components/AppLogo.jsx'

const TOGGLES = [
  ['weekly', 'Laporan mingguan', 'Ringkasan setiap Isnin, 8 pagi'],
  ['quiet', 'Amaran app senyap', 'Bila app tiada pelawat 2 hari'],
  ['spike', 'Lonjakan pelawat', 'Bila pelawat naik 2 kali ganda'],
]

// Kecilkan logo kepada 128x128 supaya muat dalam simpanan pelayar
function readLogo(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Fail mesti gambar.'))
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const s = Math.min(img.width, img.height)
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/png'))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibaca.')) }
    img.src = url
  })
}

export default function Tetapan({ apps, stats, onChange, settings, onSettings }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', url: '', logo: null })
  const [errors, setErrors] = useState({})
  const [added, setAdded] = useState(null)
  const [copied, setCopied] = useState(false)
  const [confirmId, setConfirmId] = useState(null)

  const flip = (k) => onSettings({ ...settings, [k]: !settings[k] })
  const [busy, setBusy] = useState(false)
  const [saveErr, setSaveErr] = useState('')

  const onLogo = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try { setForm((f) => ({ ...f, logo: null })); const logo = await readLogo(file); setForm((f) => ({ ...f, logo })); setErrors((x) => ({ ...x, logo: null })) }
    catch (err) { setErrors((x) => ({ ...x, logo: err.message })) }
  }

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Isi nama app.'
    if (!/^https:\/\/[^\s.]+\.[^\s]+$/.test(form.url.trim())) errs.url = 'Pautan perlu bermula dengan https://'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true); setSaveErr('')
    db.addApp(form, apps)
      .then((app) => { setAdded(app); setForm({ name: '', url: '', logo: null }); onChange() })
      .catch((err) => setSaveErr(`Gagal simpan: ${err.message}`))
      .finally(() => setBusy(false))
  }

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { setCopied(false) }
  }

  const status = (id) => {
    const q = stats[id]?.quietDays
    return q === null || q === undefined ? ['Belum ada data', true] : q >= 2 ? [`Senyap ${q} hari`, true] : ['Aktif', false]
  }

  return (
    <main className="shell" style={{ gap: 22 }}>
      <h1 style={{ margin: '4px 6px 0', fontSize: 26, letterSpacing: '-0.02em' }}>Tetapan</h1>

      <section aria-labelledby="h-apps">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="h-apps" className="group-title" style={{ margin: '0 4px' }}>App saya ({apps.length})</h2>
          <button className="text-btn" onClick={() => { setAdding(!adding); setAdded(null) }}>{adding ? 'Tutup' : '+ Tambah app'}</button>
        </div>

        {adding && (
          <div className="card" style={{ marginBottom: 10, border: '1px solid #5A52E0', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!added ? (
              <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="field">
                  <label htmlFor="f-name">Nama app</label>
                  <input id="f-name" type="text" placeholder="Contoh: Bank Soalan" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {errors.name && <span className="err" role="alert">{errors.name}</span>}
                </div>
                <div className="field">
                  <label htmlFor="f-url">Pautan app</label>
                  <input id="f-url" type="url" inputMode="url" placeholder="https://namaapp.netlify.app" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
                  {errors.url && <span className="err" role="alert">{errors.url}</span>}
                </div>
                <div className="field">
                  <label htmlFor="f-logo">Logo app (pilihan)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {form.logo ? <img src={form.logo} alt="Logo dipilih" width="44" height="44" style={{ borderRadius: 12 }} />
                      : <span style={{ width: 44, height: 44, borderRadius: 12, border: '1px dashed #A9B0BD', background: '#F3F4F6', flex: 'none' }} aria-hidden="true" />}
                    <input id="f-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onLogo} style={{ fontSize: 13, minWidth: 0 }} />
                  </div>
                  {errors.logo && <span className="err" role="alert">{errors.logo}</span>}
                </div>
                {saveErr && <span className="err" role="alert">{saveErr}</span>}
                <button className="btn" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan app'}</button>
              </form>
            ) : (
              <>
                <b>{added.name} ditambah.</b>
                <span className="muted" style={{ fontSize: 13 }}>Tampal kod ini dalam index.html app itu, sebelum &lt;/head&gt;:</span>
                <div className="code">{db.trackerSnippet(added.id)}</div>
                <button className="btn" onClick={() => copy(db.trackerSnippet(added.id))}>{copied ? 'Disalin' : 'Salin kod'}</button>
              </>
            )}
          </div>
        )}

        <div className="list">
          {apps.length === 0 && <div className="item muted">Belum ada app.</div>}
          {apps.map((a) => {
            const [label, warn] = status(a.id)
            return (
              <div key={a.id} className="item">
                <AppLogo app={a} size={36} radius={10} />
                <span className="item-text"><b>{a.name}</b><small>{a.url.replace(/^https?:\/\//, '')}</small></span>
                {confirmId === a.id ? (
                  <span style={{ display: 'flex', gap: 4 }}>
                    <button className="text-btn danger" onClick={() => db.removeApp(a.id).then(() => { setConfirmId(null); onChange() }).catch((err) => setSaveErr(`Gagal buang: ${err.message}`))}>Buang</button>
                    <button className="text-btn" style={{ color: '#5B6178' }} onClick={() => setConfirmId(null)}>Batal</button>
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12, color: warn ? '#C2410C' : '#5B6178' }}>{label}</span>
                    <button className="text-btn" style={{ color: '#5B6178' }} aria-label={`Buang ${a.name}`} onClick={() => setConfirmId(a.id)}>×</button>
                  </span>
                )}
              </div>
            )
          })}
        </div>
        {apps[0] && !adding && (
          <details style={{ margin: '10px 4px 0', fontSize: 13 }}>
            <summary style={{ cursor: 'pointer', minHeight: 32, color: '#5A52E0', fontWeight: 600 }}>Lihat kod penjejak</summary>
            {apps.map((a) => <div key={a.id} style={{ marginTop: 8 }}><span className="muted">{a.name}</span><div className="code" style={{ marginTop: 4 }}>{db.trackerSnippet(a.id)}</div></div>)}
          </details>
        )}
      </section>

      <section aria-labelledby="h-notif">
        <h2 id="h-notif" className="group-title">Notifikasi</h2>
        <div className="list">
          {TOGGLES.map(([k, label, help]) => (
            <div key={k} className="item">
              <span className="item-text"><b>{label}</b><small>{help}</small></span>
              <button className="switch" role="switch" aria-checked={settings[k]} aria-label={label} onClick={() => flip(k)} />
            </div>
          ))}
        </div>
        <p className="note">Notifikasi mula berfungsi selepas disambung ke pelayan.</p>
      </section>

      <section aria-labelledby="h-data">
        <h2 id="h-data" className="group-title">Data</h2>
        <div className="list">
          <div className="item">
            <span className="item-text"><b>Tunjuk data contoh</b><small>Untuk cuba rupa app sebelum ada pelawat sebenar</small></span>
            <button className="switch" role="switch" aria-checked={!!settings.sample} aria-label="Tunjuk data contoh" onClick={() => flip('sample')} />
          </div>
        </div>
        {saveErr && !adding && <p className="err" role="alert" style={{ margin: '8px 4px 0' }}>{saveErr}</p>}
      </section>

      <section aria-labelledby="h-pwa">
        <h2 id="h-pwa" className="group-title">Pasang di telefon</h2>
        <div className="card" style={{ fontSize: 13, lineHeight: 1.6, color: '#3A4160' }}>
          <div><b style={{ color: '#141A3A' }}>Android (Chrome):</b> menu ⋮ › Tambah ke skrin utama</div>
          <div><b style={{ color: '#141A3A' }}>iPhone (Safari):</b> butang Kongsi › Tambah ke Skrin Utama</div>
        </div>
      </section>

      <section aria-labelledby="h-acc">
        <h2 id="h-acc" className="group-title">Tentang</h2>
        <div className="list">
          <div className="item"><span className="item-text"><b>Versi</b></span><span className="muted" style={{ fontSize: 13 }}>Analytic X 0.1 (pratonton)</span></div>
        </div>
      </section>
    </main>
  )
}
