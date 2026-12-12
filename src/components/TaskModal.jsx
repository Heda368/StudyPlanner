import { useEffect, useRef, useState } from 'react'
import {
  Check,
  HeartPulse,
  PencilLine,
  Plus,
  ScrollText,
  Sparkles,
  Swords,
  Trash2,
  X,
} from 'lucide-react'
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  getDifficulty,
  normalizeDifficulty,
} from '../utils/rpg'

const SUBJECT_SUGGESTIONS = [
  'Математика',
  'Русский язык',
  'Литература',
  'История',
  'Физика',
  'Химия',
  'Биология',
  'Информатика',
  'Английский язык',
  'Экономика',
  'Обществознание',
]

const EMPTY_FORM = {
  title: '',
  subject: '',
  description: '',
  dueDate: '',
  completed: false,
  difficulty: DEFAULT_DIFFICULTY,
  subtasks: [],
}

function buildInitialForm(task) {
  if (!task) return { ...EMPTY_FORM, subtasks: [] }

  return {
    title: task.title,
    subject: task.subject,
    description: task.description ?? '',
    dueDate: task.dueDate,
    completed: Boolean(task.completed),
    difficulty: normalizeDifficulty(task.difficulty),
    subtasks: (task.subtasks ?? []).map((item) => ({
      key: String(item.id),
      id: item.id,
      title: item.title,
      isCompleted: Boolean(item.isCompleted),
    })),
  }
}

export default function TaskModal({ task, subjects, saving = false, onClose, onSave }) {
  const isEdit = Boolean(task)
  const [form, setForm] = useState(() => buildInitialForm(task))
  const [subtaskDraft, setSubtaskDraft] = useState('')
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const newSubtaskId = useRef(0)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, saving])

  const subjectOptions = [...new Set([...subjects, ...SUBJECT_SUGGESTIONS])].sort((a, b) =>
    a.localeCompare(b, 'ru'),
  )

  const doneSubtasks = form.subtasks.filter((item) => item.isCompleted).length
  const selectedDifficulty = getDifficulty(form.difficulty)

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }))
    }
  }

  function updateSubtask(key, changes) {
    setForm((current) => ({
      ...current,
      subtasks: current.subtasks.map((item) =>
        item.key === key ? { ...item, ...changes } : item,
      ),
    }))
  }

  function removeSubtask(key) {
    setForm((current) => ({
      ...current,
      subtasks: current.subtasks.filter((item) => item.key !== key),
    }))
  }

  function addSubtask() {
    const title = subtaskDraft.trim()
    if (!title) return

    newSubtaskId.current += 1
    setForm((current) => ({
      ...current,
      subtasks: [
        ...current.subtasks,
        {
          key: `new-${newSubtaskId.current}`,
          id: null,
          title,
          isCompleted: false,
        },
      ],
    }))
    setSubtaskDraft('')
  }

  function handleSubtaskDraftKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addSubtask()
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Введите название квеста'
    if (!form.subject.trim()) nextErrors.subject = 'Укажите предмет'
    if (!form.dueDate) nextErrors.dueDate = 'Выберите срок сдачи'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({
      title: form.title.trim(),
      subject: form.subject.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      completed: form.completed,
      difficulty: form.difficulty,
      monsterHp: selectedDifficulty.hp,
      xpReward: selectedDifficulty.xp,
      subtasks: form.subtasks
        .map((item) => ({
          id: item.id ?? null,
          title: item.title.trim(),
          isCompleted: Boolean(item.isCompleted),
        }))
        .filter((item) => item.title),
    })
  }

  function handleOverlayMouseDown(event) {
    if (event.target === event.currentTarget && !saving) onClose()
  }

  return (
    <div className="modal-overlay" onMouseDown={handleOverlayMouseDown}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-head">
          <div className="modal-icon">
            {isEdit ? <PencilLine size={22} /> : <ScrollText size={22} />}
          </div>
          <div className="modal-head-text">
            <p className="modal-eyebrow">
              {isEdit ? 'Редактирование квеста' : 'Новый квест'}
            </p>
            <h2 id="task-modal-title">
              {isEdit ? 'Изменить квест' : 'Принять вызов'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn modal-close"
            onClick={onClose}
            aria-label="Закрыть окно"
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="task-title">Название квеста</label>
            <input
              ref={titleRef}
              id="task-title"
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              className={errors.title ? 'has-error' : ''}
              placeholder="Например, сразить дракона истории"
              maxLength={120}
              autoComplete="off"
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="task-subject">Предмет</label>
              <input
                id="task-subject"
                type="text"
                list="subject-options"
                value={form.subject}
                onChange={(event) => updateField('subject', event.target.value)}
                className={errors.subject ? 'has-error' : ''}
                placeholder="Например, история"
                maxLength={60}
                autoComplete="off"
              />
              <datalist id="subject-options">
                {subjectOptions.map((subject) => (
                  <option key={subject} value={subject} />
                ))}
              </datalist>
              {errors.subject && <p className="field-error">{errors.subject}</p>}
            </div>

            <div className="field">
              <label htmlFor="task-date">Срок сдачи</label>
              <input
                id="task-date"
                type="date"
                value={form.dueDate}
                onChange={(event) => updateField('dueDate', event.target.value)}
                className={errors.dueDate ? 'has-error' : ''}
              />
              {errors.dueDate && <p className="field-error">{errors.dueDate}</p>}
            </div>
          </div>

          <div className="field">
            <span className="field-label" id="difficulty-label">
              Сложность монстра
            </span>
            <div
              className="difficulty-choice"
              role="radiogroup"
              aria-labelledby="difficulty-label"
            >
              {DIFFICULTIES.map((option) => {
                const active = form.difficulty === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`difficulty-option diff-${option.tone} ${active ? 'is-active' : ''}`}
                    onClick={() => updateField('difficulty', option.value)}
                  >
                    <span className="difficulty-name">
                      {option.value === 'boss' && <Swords size={13} />}
                      {option.label}
                    </span>
                    <span className="difficulty-stats">
                      <span>
                        <HeartPulse size={12} />
                        {option.hp} HP
                      </span>
                      <span>
                        <Sparkles size={12} />
                        {option.xp} XP
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="difficulty-note">{selectedDifficulty.note}</p>
          </div>

          <div className="field">
            <label htmlFor="task-description">
              Описание квеста <span className="label-optional">необязательно</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Что нужно сделать, какие материалы понадобятся…"
              maxLength={600}
            />
            <span className="field-counter">{form.description.length}/600</span>
          </div>

          <div className="field subtasks-field">
            <span className="field-label">
              Испытания
              {form.subtasks.length > 0 && (
                <span className="label-optional">
                  {doneSubtasks} из {form.subtasks.length} пройдено
                </span>
              )}
            </span>
            <p className="field-hint">
              Каждое пройденное испытание отнимает у монстра часть здоровья.
            </p>

            {form.subtasks.length > 0 && (
              <ul className="subtask-editor">
                {form.subtasks.map((item) => (
                  <li
                    key={item.key}
                    className={`subtask-editor-row ${item.isCompleted ? 'is-done' : ''}`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.isCompleted}
                      className="subtask-check"
                      onClick={() =>
                        updateSubtask(item.key, { isCompleted: !item.isCompleted })
                      }
                      aria-label={
                        item.isCompleted
                          ? `Отметить испытание «${item.title}» непройденным`
                          : `Отметить испытание «${item.title}» пройденным`
                      }
                    >
                      {item.isCompleted && <Check size={12} strokeWidth={3} />}
                    </button>
                    <input
                      type="text"
                      className="subtask-input"
                      value={item.title}
                      onChange={(event) =>
                        updateSubtask(item.key, { title: event.target.value })
                      }
                      aria-label="Название испытания"
                      maxLength={120}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className="icon-btn subtask-remove"
                      onClick={() => removeSubtask(item.key)}
                      aria-label={`Удалить испытание «${item.title}»`}
                      title="Удалить испытание"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="subtask-add">
              <input
                type="text"
                value={subtaskDraft}
                onChange={(event) => setSubtaskDraft(event.target.value)}
                onKeyDown={handleSubtaskDraftKeyDown}
                placeholder="Новое испытание — например, «найти источники»"
                maxLength={120}
                autoComplete="off"
                aria-label="Новое испытание"
              />
              <button
                type="button"
                className="btn btn-secondary subtask-add-btn"
                onClick={addSubtask}
                disabled={!subtaskDraft.trim()}
              >
                <Plus size={16} />
                Добавить
              </button>
            </div>
          </div>

          <label className="status-toggle">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(event) => updateField('completed', event.target.checked)}
            />
            <span className="switch" aria-hidden="true" />
            <span className="status-toggle-text">
              <strong>Монстр уже побежден</strong>
              <small>
                {form.completed
                  ? 'Квест попадёт в зал славы, а опыт будет начислен'
                  : 'Отметьте, если победа уже одержана'}
              </small>
            </span>
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? 'Сохраняем…'
                : isEdit
                  ? 'Сохранить квест'
                  : 'Принять вызов'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
