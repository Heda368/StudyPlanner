export const DEFAULT_PRIORITY = 'Средний'

export const PRIORITY_OPTIONS = [
  { value: 'Высокий', tone: 'high' },
  { value: 'Средний', tone: 'medium' },
  { value: 'Низкий', tone: 'low' },
]

const PRIORITY_ALIASES = {
  высокий: 'Высокий',
  средний: 'Средний',
  низкий: 'Низкий',
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
}

const PRIORITY_RANK = {
  Высокий: 0,
  Средний: 1,
  Низкий: 2,
}

/** Приводит значение из базы к одному из трёх приоритетов. */
export function normalizePriority(value) {
  if (typeof value !== 'string') return DEFAULT_PRIORITY
  return PRIORITY_ALIASES[value.trim().toLowerCase()] ?? DEFAULT_PRIORITY
}

/** Возвращает тон для цветного бейджа: high / medium / low. */
export function getPriorityTone(value) {
  const priority = normalizePriority(value)
  return PRIORITY_OPTIONS.find((option) => option.value === priority)?.tone ?? 'medium'
}

/** Меньше число — выше приоритет. */
export function getPriorityRank(value) {
  return PRIORITY_RANK[normalizePriority(value)] ?? PRIORITY_RANK[DEFAULT_PRIORITY]
}
