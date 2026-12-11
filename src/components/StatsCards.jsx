import { AlertTriangle, CheckCircle2, Clock3, ListTodo } from 'lucide-react'

export default function StatsCards({ stats }) {
  const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  const cards = [
    {
      key: 'total',
      label: 'Всего заданий',
      value: stats.total,
      note: 'в вашем плане',
      icon: ListTodo,
      tone: 'sand',
    },
    {
      key: 'active',
      label: 'В работе',
      value: stats.active,
      note: stats.active === 0 ? 'всё закрыто' : 'нужно сделать',
      icon: Clock3,
      tone: 'amber',
    },
    {
      key: 'completed',
      label: 'Выполнено',
      value: stats.completed,
      note: `${percent}% прогресса`,
      icon: CheckCircle2,
      tone: 'green',
    },
    {
      key: 'overdue',
      label: 'Просрочено',
      value: stats.overdue,
      note: stats.overdue === 0 ? 'отличный темп' : 'требует внимания',
      icon: AlertTriangle,
      tone: 'rose',
    },
  ]

  return (
    <section className="stats-grid" aria-label="Статистика по заданиям">
      {cards.map(({ key, label, value, note, icon: Icon, tone }) => (
        <article key={key} className={`stat-card stat-${tone}`}>
          <div className="stat-icon">
            <Icon size={21} />
          </div>
          <div className="stat-text">
            <span className="stat-label">{label}</span>
            <strong className="stat-value">{value}</strong>
            <span className="stat-note">{note}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
