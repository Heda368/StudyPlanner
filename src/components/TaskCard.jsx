import {
  BookOpen,
  CalendarDays,
  Crown,
  Ghost,
  HeartPulse,
  ListChecks,
  Pencil,
  Rat,
  RotateCcw,
  Skull,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react'
import { formatDueDate, getDueStatus, isOverdue } from '../utils/date'
import {
  getDifficulty,
  getTaskHp,
  getTaskMaxHp,
  getTaskXp,
} from '../utils/rpg'
import { getSubjectTone } from '../utils/subject'

const MONSTER_ICONS = {
  easy: Rat,
  medium: Ghost,
  boss: Crown,
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task)
  const dueStatus = getDueStatus(task.dueDate, task.completed)
  const tone = getSubjectTone(task.subject)
  const difficulty = getDifficulty(task.difficulty)
  const MonsterIcon = MONSTER_ICONS[difficulty.value] ?? Ghost

  const maxHp = getTaskMaxHp(task)
  const hp = getTaskHp(task)
  const hpPercent = maxHp > 0 ? Math.round((hp / maxHp) * 100) : 0
  const xpReward = getTaskXp(task)

  const subtasks = task.subtasks ?? []
  const doneSubtasks = subtasks.filter((item) => item.isCompleted).length
  const subtaskPercent =
    subtasks.length > 0 ? Math.round((doneSubtasks / subtasks.length) * 100) : 0

  return (
    <article
      className={`task-card monster-${difficulty.tone} ${task.completed ? 'is-completed' : ''} ${overdue ? 'is-overdue' : ''}`}
    >
      <div className="monster-emblem" aria-hidden="true">
        <MonsterIcon size={26} strokeWidth={1.6} />
        {overdue && (
          <span className="monster-alert">
            <Skull size={12} strokeWidth={2.4} />
          </span>
        )}
      </div>

      <div className="task-body">
        <div className="task-head">
          <h3 className="task-title">{task.title}</h3>
          <span className={`difficulty-pill diff-${difficulty.tone}`}>
            {difficulty.label}
          </span>
        </div>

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

          <span className="xp-pill" title={`Награда за победу: ${xpReward} XP`}>
            <Sparkles size={13} />+{xpReward} XP
          </span>

          {dueStatus && (
            <span className={`status-pill status-${dueStatus.tone}`}>
              {dueStatus.label}
            </span>
          )}
        </div>

        <div className={`hp-block ${hpPercent <= 30 && !task.completed ? 'is-low' : ''}`}>
          <div className="hp-head">
            <span className="hp-label">
              <HeartPulse size={13} />
              {task.completed ? 'Монстр повержен' : 'Здоровье монстра'}
            </span>
            <span className="hp-value">
              {hp} / {maxHp} HP
            </span>
          </div>
          <div
            className="hp-bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={maxHp}
            aria-valuenow={hp}
            aria-label={`Здоровье монстра: ${hp} из ${maxHp}`}
          >
            <span style={{ width: `${hpPercent}%` }} />
          </div>
        </div>

        {subtasks.length > 0 && (
          <div
            className={`subtask-progress ${doneSubtasks === subtasks.length ? 'is-done' : ''}`}
          >
            <div className="subtask-progress-head">
              <ListChecks size={13} />
              <span>
                {doneSubtasks} из {subtasks.length} испытаний пройдено
              </span>
              <span className="subtask-progress-pct">{subtaskPercent}%</span>
            </div>
            <div
              className="subtask-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={subtaskPercent}
              aria-label={`Испытания: ${doneSubtasks} из ${subtasks.length}`}
            >
              <span style={{ width: `${subtaskPercent}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="task-actions">
        <button
          type="button"
          className={`strike-btn ${task.completed ? 'is-resurrect' : ''}`}
          onClick={() => onToggle(task.id)}
          aria-pressed={task.completed}
          aria-label={
            task.completed
              ? `Вернуть в бой монстра «${task.title}»`
              : `Нанести удар и победить монстра «${task.title}»`
          }
        >
          {task.completed ? (
            <RotateCcw size={16} strokeWidth={2.2} />
          ) : (
            <Swords size={16} strokeWidth={2.2} />
          )}
          <span>{task.completed ? 'Воскресить' : 'Нанести удар'}</span>
        </button>

        <div className="task-icon-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(task)}
            aria-label={`Редактировать квест «${task.title}»`}
            title="Редактировать квест"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(task)}
            aria-label={`Удалить квест «${task.title}»`}
            title="Удалить квест"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}
