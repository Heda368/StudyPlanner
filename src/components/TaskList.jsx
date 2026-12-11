import { CalendarClock, CheckCircle2 } from 'lucide-react'
import { VIEWS } from '../constants'
import { getUpcomingGroupKey } from '../utils/date'
import TaskCard from './TaskCard'
import EmptyState, { FirstTaskEmpty, SearchEmpty } from './EmptyState'

const UPCOMING_GROUPS = [
  { key: 'overdue', label: 'Просроченные' },
  { key: 'today', label: 'Сегодня' },
  { key: 'tomorrow', label: 'Завтра' },
  { key: 'week', label: 'На этой неделе' },
  { key: 'later', label: 'Позже' },
]

function buildGroups(tasks, view) {
  if (view === 'completed') {
    return [{ key: 'done', label: 'Выполненные задания', tasks }]
  }

  if (view === 'all') {
    const active = tasks.filter((task) => !task.completed)
    const completed = tasks.filter((task) => task.completed)
    return [
      { key: 'active', label: 'В работе', tasks: active },
      { key: 'done', label: 'Выполненные', tasks: completed },
    ].filter((group) => group.tasks.length > 0)
  }

  const buckets = {
    overdue: [],
    today: [],
    tomorrow: [],
    week: [],
    later: [],
  }

  tasks.forEach((task) => {
    buckets[getUpcomingGroupKey(task.dueDate)].push(task)
  })

  return UPCOMING_GROUPS.map((group) => ({
    ...group,
    tasks: buckets[group.key],
  })).filter((group) => group.tasks.length > 0)
}

export default function TaskList({
  tasks,
  view,
  totalCount,
  hasFilters,
  onAdd,
  onResetFilters,
  onToggle,
  onEdit,
  onDelete,
}) {
  if (tasks.length === 0) {
    if (hasFilters) {
      return <SearchEmpty onReset={onResetFilters} />
    }

    if (totalCount === 0) {
      return <FirstTaskEmpty onAdd={onAdd} />
    }

    const config = VIEWS[view]
    return (
      <EmptyState
        icon={view === 'completed' ? CheckCircle2 : CalendarClock}
        title={config.emptyTitle}
        text={config.emptyText}
        actionLabel={view === 'completed' ? null : 'Добавить задание'}
        onAction={onAdd}
      />
    )
  }

  const groups = buildGroups(tasks, view)

  return (
    <section className="task-list" aria-label="Список заданий">
      {groups.map((group) => (
        <div className="task-group" key={group.key}>
          <div className="group-head">
            <h2>{group.label}</h2>
            <span className="group-count">{group.tasks.length}</span>
          </div>

          <div className="group-items">
            {group.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
