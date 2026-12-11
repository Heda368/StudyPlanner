import {
  CalendarClock,
  CheckCircle2,
  Database,
  GraduationCap,
  LayoutGrid,
  Lightbulb,
} from 'lucide-react'
import { NAV_ITEMS } from '../constants'

const NAV_ICONS = {
  grid: LayoutGrid,
  calendar: CalendarClock,
  check: CheckCircle2,
}

export default function Sidebar({ view, counts, stats, onChangeView }) {
  const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">
          <GraduationCap size={24} strokeWidth={2.2} />
        </div>
        <div className="brand-text">
          <strong>Study Planner</strong>
          <span>твой учебный ритм</span>
        </div>
      </div>

      <nav className="nav" aria-label="Разделы заданий">
        <p className="nav-label">Меню</p>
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
          aria-label={`Выполнено ${percent}% заданий`}
        >
          <div className="progress-ring-inner">
            <strong>{percent}%</strong>
            <span>готово</span>
          </div>
        </div>
        <div className="progress-info">
          <span className="progress-label">Прогресс</span>
          <strong>
            {stats.completed} из {stats.total}
          </strong>
          <span>заданий выполнено</span>
        </div>
      </div>

      <div className="sidebar-tip">
        <div className="tip-icon">
          <Lightbulb size={16} />
        </div>
        <div>
          <strong>Совет дня</strong>
          <p>Разбивайте большие задачи на маленькие шаги — так проще начать.</p>
        </div>
      </div>

      <div className="sidebar-note">
        <Database size={14} />
        <span>Задания синхронизируются с Supabase</span>
      </div>
    </aside>
  )
}
