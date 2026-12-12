import { useMemo, useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { CalendarDays, CalendarRange } from 'lucide-react'
import { isOverdue, toISODate } from '../utils/date'
import { getPriorityRank } from '../utils/priority'
import TaskCard from './TaskCard'

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value
}

export default function CalendarView({ tasks, onToggle, onEdit, onDelete }) {
  const [selectedDate, setSelectedDate] = useState(() => new Date())

  const tasksByDate = useMemo(() => {
    const map = new Map()
    tasks.forEach((task) => {
      if (!task.dueDate) return
      const list = map.get(task.dueDate) ?? []
      list.push(task)
      map.set(task.dueDate, list)
    })
    return map
  }, [tasks])

  const selectedKey = toISODate(selectedDate)
  const dayTasks = useMemo(() => {
    const list = tasksByDate.get(selectedKey) ?? []
    return [...list].sort(
      (a, b) =>
        Number(a.completed) - Number(b.completed) ||
        getPriorityRank(a.priority) - getPriorityRank(b.priority) ||
        a.title.localeCompare(b.title, 'ru'),
    )
  }, [tasksByDate, selectedKey])

  function getDayTasks(date) {
    return tasksByDate.get(toISODate(date)) ?? []
  }

  function tileContent({ date, view }) {
    if (view !== 'month') return null
    const items = getDayTasks(date)
    if (items.length === 0) return null

    return (
      <div className="calendar-dots" aria-hidden="true">
        {items.slice(0, 3).map((task, index) => (
          <span
            key={`${task.id}-${index}`}
            className={`calendar-dot ${task.completed ? 'is-done' : 'is-active'}`}
          />
        ))}
      </div>
    )
  }

  function tileClassName({ date, view }) {
    if (view !== 'month') return null
    const items = getDayTasks(date)
    if (items.length === 0) return null

    const classes = ['has-tasks']
    if (items.some((task) => isOverdue(task))) classes.push('has-overdue')
    return classes.join(' ')
  }

  const dayLabel = capitalize(
    format(selectedDate, 'd MMMM yyyy, EEEE', { locale: ru }),
  )

  return (
    <section className="calendar-layout" aria-label="Календарь заданий">
      <div className="calendar-card">
        <div className="calendar-card-head">
          <div className="chart-title">
            <span className="chart-icon">
              <CalendarRange size={17} />
            </span>
            <div>
              <h2>Календарь</h2>
              <p>Нажмите на день, чтобы увидеть задания</p>
            </div>
          </div>
          <div className="calendar-legend" aria-hidden="true">
            <span>
              <i className="calendar-dot is-active" /> в работе
            </span>
            <span>
              <i className="calendar-dot is-done" /> выполнено
            </span>
          </div>
        </div>

        <Calendar
          locale="ru-RU"
          value={selectedDate}
          onChange={(value) => {
            if (value instanceof Date) setSelectedDate(value)
          }}
          onClickDay={(value) => setSelectedDate(value)}
          tileContent={tileContent}
          tileClassName={tileClassName}
          showNeighboringMonth={false}
          className="study-calendar"
        />
      </div>

      <div className="day-panel">
        <div className="day-panel-head">
          <div>
            <p className="day-eyebrow">Выбранный день</p>
            <h2>{dayLabel}</h2>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-today"
            onClick={() => setSelectedDate(new Date())}
          >
            Сегодня
          </button>
        </div>

        <div className="day-panel-meta">
          {dayTasks.length > 0
            ? `${dayTasks.length} ${dayTasks.length === 1 ? 'задание' : dayTasks.length < 5 ? 'задания' : 'заданий'}`
            : 'Свободный день'}
        </div>

        {dayTasks.length > 0 ? (
          <div className="day-tasks">
            {dayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="day-empty">
            <CalendarDays size={26} />
            <h3>На этот день заданий нет</h3>
            <p>Выберите другой день или добавьте новое задание.</p>
          </div>
        )}
      </div>
    </section>
  )
}
