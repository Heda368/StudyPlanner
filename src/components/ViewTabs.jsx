import { CalendarDays, ChartPie, ScrollText } from 'lucide-react'
import { MODES } from '../constants'

const MODE_ICONS = {
  list: ScrollText,
  calendar: CalendarDays,
  stats: ChartPie,
}

export default function ViewTabs({ mode, onChange }) {
  return (
    <div className="view-tabs" role="tablist" aria-label="Режим отображения">
      {MODES.map((item) => {
        const Icon = MODE_ICONS[item.id]
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={mode === item.id}
            className={`view-tab ${mode === item.id ? 'is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <Icon size={16} />
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
