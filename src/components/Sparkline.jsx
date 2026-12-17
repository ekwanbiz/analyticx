export default function Sparkline({ values, color = '#4C45D6', width = 54, height = 20 }) {
  if (!values.length) return null
  const max = Math.max(1, ...values)
  const step = values.length > 1 ? 96 / (values.length - 1) : 0
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(26 - (v / max) * 22).toFixed(1)}`).join(' ')
  return (
    <svg width={width} height={height} viewBox="0 0 96 28" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
