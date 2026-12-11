const MS_PER_DAY = 24 * 60 * 60 * 1000

export const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

export const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
]

export const WEEKDAYS = [
  'Воскресенье',
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
]

/** Разбирает дату формата YYYY-MM-DD в локальную дату. */
export function parseISODate(value) {
  if (typeof value !== 'string') return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

/** Превращает локальную дату в строку YYYY-MM-DD. */
export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Возвращает сегодняшнюю дату без времени. */
export function todayISO() {
  return toISODate(new Date())
}

/** Возвращает дату через n дней от сегодняшнего дня. */
export function addDaysISO(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/** Количество дней от сегодня до указанной даты (может быть отрицательным). */
export function daysUntil(value) {
  const due = parseISODate(value)
  const today = parseISODate(todayISO())
  if (!due || !today) return 0
  return Math.round((due.getTime() - today.getTime()) / MS_PER_DAY)
}

/** Форматирует дату сдачи: «15 дек 2026». */
export function formatDueDate(value) {
  const date = parseISODate(value)
  if (!date) return 'Дата не указана'
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`
}

/** Форматирует дату сдачи полностью: «15 декабря 2026». */
export function formatDueDateLong(value) {
  const date = parseISODate(value)
  if (!date) return 'Дата не указана'
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`
}

/** Сегодняшняя дата для шапки: «Пятница, 11 декабря». */
export function formatTodayLabel() {
  const date = new Date()
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`
}

/** Задание просрочено, если оно не выполнено, а дата сдачи уже прошла. */
export function isOverdue(task) {
  return !task.completed && daysUntil(task.dueDate) < 0
}

/** Возвращает подпись и тон для срока сдачи. */
export function getDueStatus(value, completed = false) {
  if (completed) return null

  const diff = daysUntil(value)

  if (diff < 0) {
    const days = Math.abs(diff)
    const word = days % 10 === 1 && days % 100 !== 11 ? 'день' : 'дн.'
    return { label: `Просрочено на ${days} ${word}`, tone: 'danger' }
  }
  if (diff === 0) return { label: 'Сегодня', tone: 'warning' }
  if (diff === 1) return { label: 'Завтра', tone: 'warning' }
  if (diff <= 4) return { label: `Через ${diff} дн.`, tone: 'neutral' }

  return null
}

/** Группирует задания для раздела «Предстоящие» по срочности. */
export function getUpcomingGroupKey(value) {
  const diff = daysUntil(value)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff === 1) return 'tomorrow'
  if (diff <= 7) return 'week'
  return 'later'
}
