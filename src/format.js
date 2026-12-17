export const fmt = (n) => Math.round(n).toLocaleString('en-US')
export function changeText(c) {
  if (c === null) return { text: 'baharu', cls: 'muted' }
  return { text: `${c >= 0 ? '↑' : '↓'} ${Math.abs(c)}%`, cls: c >= 0 ? 'up' : 'down' }
}
const HARI = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab']
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']
export const dayShort = (ts) => HARI[new Date(ts).getDay()]
export const dateShort = (ts) => { const d = new Date(ts); return `${d.getDate()} ${BULAN[d.getMonth()]}` }
export function greeting(now = new Date()) {
  const h = now.getHours()
  return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'
}
