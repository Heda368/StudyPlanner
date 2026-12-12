import {
  CalendarClock,
  Database,
  ScrollText,
  Skull,
  Swords,
} from 'lucide-react'
import { NAV_ITEMS } from '../constants'

const NAV_ICONS = {
  scroll: ScrollText,
  swords: Swords,
  skull: Skull,
}

export default function Sidebar({ view, counts, stats, onChangeView }) {
  const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">
          <Swords size={24} strokeWidth={2.1} />
        </div>
        <div className="brand-text">
          <strong>RPG-Планер</strong>
          <span>битва с дедлайнами</span>
        </div>
      </div>

      <nav className="nav" aria-label="Разделы квестов">
        <p className="nav-label">Журнал героя</p>
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.icon]
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${view === item.id ? 'is-active' : ''}`}
              onClick={() => onChangeView(item.id)}
              aria-current={view === item.id ? 'page' : undefined}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              <span className="nav-badge">{counts[item.id]}</span>
            </button>
          )
        })}
      </nav>

      <div className="progress-card">
        <div
          className="progress-ring"
          style={{ '--progress': `${percent}%` }}
          role="img"
          aria-label={`Побеждено ${percent}% монстров`}
        >
          <div className="progress-ring-inner">
            <strong>{percent}%</strong>
            <span>побеждено</span>
          </div>
        </div>
        <div className="progress-info">
          <span className="progress-label">Летопись побед</span>
          <strong>
            {stats.completed} из {stats.total}
          </strong>
          <span>монстров повержено</span>
        </div>
      </div>

      <div className="sidebar-tip">
        <div className="tip-icon">
          <CalendarClock size={16} />
        </div>
        <div>
          <strong>Совет героя</strong>
          <p>Разбейте босса на испытания — каждый шаг отнимает у него здоровье.</p>
        </div>
      </div>

      <div className="sidebar-note">
        <Database size={14} />
        <span>Квесты синхронизируются с Supabase</span>
      </div>
    </aside>
  )
}
