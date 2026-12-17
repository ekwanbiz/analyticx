import { Icon } from './Icons.jsx'

const TABS = [['utama', 'Utama', 'home'], ['view', 'View', 'grid'], ['tetapan', 'Tetapan', 'gear']]

export default function TabBar({ tab, onChange }) {
  return (
    <nav className="tabbar" aria-label="Tab utama">
      {TABS.map(([id, label, icon]) => (
        <button key={id} className="tab" aria-current={tab === id ? 'page' : undefined} onClick={() => onChange(id)}>
          <Icon name={icon} size={22} stroke={tab === id ? 2 : 1.8} />
          {label}
        </button>
      ))}
    </nav>
  )
}
