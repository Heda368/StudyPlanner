import { BookOpen, CalendarDays, Check, ListChecks, Pencil, Trash2 } from 'lucide-react'
import { formatDueDate, getDueStatus, isOverdue } from '../utils/date'
import { getPriorityTone, normalizePriority } from '../utils/priority'
import { getSubjectTone } from '../utils/subject'

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task)
  const dueStatus = getDueStatus(task.dueDate, task.completed)
  const tone = getSubjectTone(task.subject)
  const priority = normalizePriority(task.priority)
  const priorityTone = getPriorityTone(priority)

  const subtasks = task.subtasks ?? []
  const doneSubtasks = subtasks.filter((item) => item.isCompleted).length
  const subtaskPercent =
    subtasks.length > 0 ? Math.round((doneSubtasks / subtasks.length) * 100) : 0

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

          <span
            className={`priority-pill priority-${priorityTone}`}
            title={`Приоритет: ${priority}`}
          >
            <span className="priority-dot" aria-hidden="true" />
            {priority}
          </span>

          {dueStatus && (
            <span className={`status-pill status-${dueStatus.tone}`}>{dueStatus.label}</span>
          )}
        </div>

        {subtasks.length > 0 && (
          <div
            className={`subtask-progress ${doneSubtasks === subtasks.length ? 'is-done' : ''}`}
          >
            <div className="subtask-progress-head">
              <ListChecks size={13} />
              <span>
                {doneSubtasks} из {subtasks.length} выполнено
              </span>
              <span className="subtask-progress-pct">{subtaskPercent}%</span>
            </div>
            <div
              className="subtask-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={subtaskPercent}
              aria-label={`Подзадачи: ${doneSubtasks} из ${subtasks.length} выполнено`}
            >
              <span style={{ width: `${subtaskPercent}%` }} />
            </div>
          </div>
        )}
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
