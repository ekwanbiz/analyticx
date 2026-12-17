// Logo setiap app: gambar yang dimuat naik, atau logo dummy (warna + huruf) jika tiada.
const COLORS = [
  ['#FFB547', '#F27C1E'], ['#6D7BF7', '#4656E0'], ['#35D29A', '#16A574'],
  ['#5FD3E8', '#24A7C6'], ['#B57BEF', '#8A45D6'], ['#525A73', '#2A3046'],
]
// TerokaMath: ikon kelalang (sama seperti lakaran)
const KNOWN = { terokamath: 'M10 3h4M10.5 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L13.5 9V3M7.5 15h9' }

export function colorFor(id) {
  const h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0)
  return COLORS[id === 'terokamath' ? 0 : h % COLORS.length]
}

export default function AppLogo({ app, size = 40, radius = 12, ring = false }) {
  const [a, b] = colorFor(app.id)
  const style = {
    width: size, height: size, borderRadius: radius,
    background: app.logo ? '#fff' : `linear-gradient(145deg, ${a} 0%, ${b} 100%)`,
    boxShadow: ring ? 'none' : `0 4px 10px ${b}55`,
    border: ring ? '3px solid #fff' : 'none',
    fontSize: size * 0.42,
  }
  return (
    <span className="logo" style={style} aria-hidden="true">
      {app.logo ? <img src={app.logo} alt="" /> : KNOWN[app.id] ? (
        <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={KNOWN[app.id]} /></svg>
      ) : app.name.replace(/^e-/i, '').charAt(0).toUpperCase()}
    </span>
  )
}
