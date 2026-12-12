import { isOverdue } from './date'

/*
 * Правила RPG-Планера: сложность монстров, здоровье и опыт героя.
 *
 * Сложность хранится в базе косвенно — через monster_hp и xp_reward.
 * В интерфейсе удобнее работать с ключами easy / medium / boss.
 */

export const DIFFICULTIES = [
  {
    value: 'easy',
    label: 'Легкий',
    tone: 'easy',
    hp: 50,
    xp: 25,
    note: 'Мелкий монстр — быстрая победа',
  },
  {
    value: 'medium',
    label: 'Средний',
    tone: 'medium',
    hp: 100,
    xp: 50,
    note: 'Достойный противник',
  },
  {
    value: 'boss',
    label: 'Босс',
    tone: 'boss',
    hp: 300,
    xp: 150,
    note: 'Большой квест — большая награда',
  },
]

export const DEFAULT_DIFFICULTY = 'medium'

const DIFFICULTY_ALIASES = {
  easy: 'easy',
  легкий: 'easy',
  лёгкий: 'easy',
  small: 'easy',
  medium: 'medium',
  средний: 'medium',
  normal: 'medium',
  boss: 'boss',
  босс: 'boss',
  hard: 'boss',
  сложный: 'boss',
}

const DIFFICULTY_RANK = {
  boss: 0,
  medium: 1,
  easy: 2,
}

/** Приводит значение из формы или базы к ключу сложности. */
export function normalizeDifficulty(value) {
  if (typeof value !== 'string') return DEFAULT_DIFFICULTY
  return DIFFICULTY_ALIASES[value.trim().toLowerCase()] ?? DEFAULT_DIFFICULTY
}

/** Возвращает полное описание сложности. */
export function getDifficulty(value) {
  const key = normalizeDifficulty(value)
  return DIFFICULTIES.find((item) => item.value === key) ?? DIFFICULTIES[1]
}

/** Определяет сложность по здоровью монстра из базы. */
export function difficultyFromHp(hp) {
  const value = Number(hp)
  if (!Number.isFinite(value)) return DEFAULT_DIFFICULTY
  if (value >= 200) return 'boss'
  if (value <= 75) return 'easy'
  return 'medium'
}

/** Меньше число — сложнее монстр. */
export function getDifficultyRank(value) {
  return DIFFICULTY_RANK[normalizeDifficulty(value)] ?? DIFFICULTY_RANK.medium
}

/* ---------- Уровни героя ---------- */

/**
 * Сколько всего XP нужно, чтобы достичь уровня.
 * 1 уровень — 0 XP, 2 — 100 XP, 3 — 250 XP, 4 — 450 XP и далее.
 * Каждый следующий уровень требует на 50 XP больше предыдущего.
 */
export function xpThresholdForLevel(level) {
  const n = Math.max(1, Math.floor(Number(level) || 1))
  return 100 * (n - 1) + 25 * (n - 1) * (n - 2)
}

/** Уровень героя по накопленному опыту. */
export function getLevelForXp(totalXp) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0))
  let level = 1
  while (xpThresholdForLevel(level + 1) <= xp) level += 1
  return level
}

/** Полный прогресс уровня: границы, процент и остаток до следующего. */
export function getLevelProgress(totalXp) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0))
  const level = getLevelForXp(xp)
  const levelFloor = xpThresholdForLevel(level)
  const nextLevelXp = xpThresholdForLevel(level + 1)
  const xpForLevel = nextLevelXp - levelFloor
  const xpIntoLevel = xp - levelFloor
  const percent =
    xpForLevel > 0
      ? Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpForLevel) * 100)))
      : 0

  return {
    totalXp: xp,
    level,
    levelFloor,
    nextLevelXp,
    xpForLevel,
    xpIntoLevel,
    xpToNext: Math.max(0, nextLevelXp - xp),
    percent,
  }
}

const HERO_TITLES = [
  { min: 1, title: 'Новичок' },
  { min: 3, title: 'Оруженосец' },
  { min: 5, title: 'Рыцарь' },
  { min: 7, title: 'Паладин' },
  { min: 9, title: 'Лорд' },
  { min: 12, title: 'Легенда' },
]

export function getHeroTitle(level) {
  let title = HERO_TITLES[0].title
  HERO_TITLES.forEach((item) => {
    if (level >= item.min) title = item.title
  })
  return title
}

/* ---------- Монстры и герой ---------- */

export function getTaskMaxHp(task) {
  const value = Number(task?.monsterHp)
  if (Number.isFinite(value) && value > 0) return Math.round(value)
  return getDifficulty(task?.difficulty).hp
}

export function getTaskXp(task) {
  const value = Number(task?.xpReward)
  if (Number.isFinite(value) && value >= 0) return Math.round(value)
  return getDifficulty(task?.difficulty).xp
}

/**
 * Текущее здоровье монстра. Побеждённый монстр всегда 0 HP,
 * а пройденные испытания (подзадачи) отнимают часть здоровья.
 */
export function getTaskHp(task) {
  if (task?.completed) return 0

  const maxHp = getTaskMaxHp(task)
  const subtasks = task?.subtasks ?? []
  if (subtasks.length === 0) return maxHp

  const done = subtasks.filter((item) => item.isCompleted).length
  const damage = Math.round((maxHp * done) / subtasks.length)
  return Math.max(1, maxHp - damage)
}

/** Собирает статистику героя по всем квестам. */
export function getHeroStats(tasks) {
  const list = tasks ?? []
  const defeatedTasks = list.filter((task) => task.completed)
  const totalXp = defeatedTasks.reduce((sum, task) => sum + getTaskXp(task), 0)
  const overdue = list.filter((task) => isOverdue(task)).length

  const difficultyCounts = { easy: 0, medium: 0, boss: 0 }
  list.forEach((task) => {
    difficultyCounts[normalizeDifficulty(task.difficulty)] += 1
  })

  return {
    total: list.length,
    defeated: defeatedTasks.length,
    active: list.length - defeatedTasks.length,
    overdue,
    difficultyCounts,
    ...getLevelProgress(totalXp),
  }
}
