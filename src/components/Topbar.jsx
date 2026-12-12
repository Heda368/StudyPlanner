import { Sparkles, Swords } from 'lucide-react'
import { VIEWS } from '../constants'
import { formatTodayLabel } from '../utils/date'

export default function Topbar({ view, onAdd, disabled = false }) {
  const config = VIEWS[view]

  return (
    <header className="topbar">
      <div className="topbar-text">
        <p className="eyebrow">
          <Sparkles size={14} />
          {formatTodayLabel()}
        </p>
        <h1>{config.heading}</h1>
        <p className="subtitle">{config.subtitle}</p>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-add"
        onClick={onAdd}
        disabled={disabled}
      >
        <Swords size={18} strokeWidth={2.4} />
        Принять вызов
      </button>
    </header>
  )
}
