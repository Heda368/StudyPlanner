import { BookOpen, CalendarDays, Check, Pencil, Trash2 } from 'lucide-react'
import { formatDueDate, getDueStatus, isOverdue } from '../utils/date'
import { getSubjectTone } from '../utils/subject'

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task)
  const dueStatus = getDueStatus(task.dueDate, task.completed)
  const tone = getSubjectTone(task.subject)

  return (
    <article
      className={`task-card ${task.completed ? 'is-completed' : ''} ${overdue ? 'is-overdue' : ''}`}
    >
      <button
        type="button"
        className="task-check"
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed
            ? `Вернуть в работу задание «${task.title}»`
            : `Отметить выполненным задание «${task.title}»`
        }
        aria-pressed={task.completed}
      >
        {task.completed && <Check size={15} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <h3 className="task-title">{task.title}</h3>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          <span className={`subject-pill tone-${tone}`}>
            <BookOpen size={13} />
            {task.subject}
          </span>

          <span className={`date-pill ${overdue ? 'is-danger' : ''}`}>
            <CalendarDays size={13} />
            {formatDueDate(task.dueDate)}
          </span>

          {dueStatus && (
            <span className={`status-pill status-${dueStatus.tone}`}>{dueStatus.label}</span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(task)}
          aria-label={`Редактировать задание «${task.title}»`}
          title="Редактировать"
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          onClick={() => onDelete(task)}
          aria-label={`Удалить задание «${task.title}»`}
          title="Удалить"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  )
}
