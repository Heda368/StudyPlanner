import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, PencilLine, X } from 'lucide-react'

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
}

export default function TaskModal({ task, subjects, saving = false, onClose, onSave }) {
  const isEdit = Boolean(task)
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title,
          subject: task.subject,
          description: task.description ?? '',
          dueDate: task.dueDate,
          completed: Boolean(task.completed),
        }
      : EMPTY_FORM,
  )
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)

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

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Введите название задания'
    if (!form.subject.trim()) nextErrors.subject = 'Укажите предмет'
    if (!form.dueDate) nextErrors.dueDate = 'Выберите дату сдачи'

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
            {isEdit ? <PencilLine size={22} /> : <CalendarPlus size={22} />}
          </div>
          <div className="modal-head-text">
            <p className="modal-eyebrow">{isEdit ? 'Редактирование' : 'Новое задание'}</p>
            <h2 id="task-modal-title">
              {isEdit ? 'Изменить задание' : 'Что нужно сделать?'}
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
            <label htmlFor="task-title">Название</label>
            <input
              ref={titleRef}
              id="task-title"
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              className={errors.title ? 'has-error' : ''}
              placeholder="Например, подготовить презентацию"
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
              <label htmlFor="task-date">Дата сдачи</label>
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
            <label htmlFor="task-description">
              Описание <span className="label-optional">необязательно</span>
            </label>
            <textarea
              id="task-description"
              rows={4}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Что именно нужно сделать, какие материалы понадобятся…"
              maxLength={600}
            />
            <span className="field-counter">{form.description.length}/600</span>
          </div>

          <label className="status-toggle">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(event) => updateField('completed', event.target.checked)}
            />
            <span className="switch" aria-hidden="true" />
            <span className="status-toggle-text">
              <strong>Задание выполнено</strong>
              <small>
                {form.completed
                  ? 'Задание попадёт в раздел «Выполненные»'
                  : 'Отметьте, если работа уже сдана'}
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
                  ? 'Сохранить изменения'
                  : 'Добавить задание'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
