import { STORAGE_KEY } from '../constants'
import { supabase } from '../supabaseClient'
import { difficultyFromHp, getDifficulty } from '../utils/rpg'

/*
 * Слой работы с таблицами public.tasks и public.subtasks.
 *
 * В базе:
 *   tasks:    id, title, subject, description, due_date, status,
 *             monster_hp, xp_reward, created_at
 *   subtasks: id, task_id, title, is_completed
 *
 * В интерфейсе квест выглядит так:
 *   {
 *     id, title, subject, description, dueDate, completed, createdAt,
 *     monsterHp, xpReward, difficulty,
 *     subtasks: [{ id, title, isCompleted }]
 *   }
 */

const TASK_COLUMNS =
  'id, title, subject, description, due_date, status, created_at, ' +
  'monster_hp, xp_reward, subtasks(id, title, is_completed)'

const LEGACY_MIGRATION_KEY = 'study-planner.supabase-migrated.v1'

const COMPLETED_STATUS = 'Побежден'
const ACTIVE_STATUS = 'В бою'

const COMPLETED_ALIASES = new Set([
  'побежден',
  'побеждён',
  'completed',
  'complete',
  'done',
  'выполнено',
])

function normalizeDueDate(value) {
  if (typeof value !== 'string') return ''
  return value.slice(0, 10)
}

function normalizeStatus(value) {
  const normalized = String(value ?? '').trim().toLowerCase()
  return COMPLETED_ALIASES.has(normalized) ? COMPLETED_STATUS : ACTIVE_STATUS
}

function normalizeHp(value) {
  const hp = Number(value)
  if (!Number.isFinite(hp) || hp <= 0) return 100
  return Math.min(99999, Math.round(hp))
}

function normalizeXp(value) {
  const xp = Number(value)
  if (!Number.isFinite(xp) || xp < 0) return 50
  return Math.min(99999, Math.round(xp))
}

function mapSubtaskRow(row) {
  return {
    id: String(row.id),
    title: row.title ?? '',
    isCompleted: Boolean(row.is_completed),
  }
}

function sortSubtasks(list) {
  return [...list].sort((a, b) => Number(a.id) - Number(b.id))
}

export function mapRowToTask(row) {
  const completed = normalizeStatus(row.status) === COMPLETED_STATUS
  const monsterHp = normalizeHp(row.monster_hp)
  const xpReward = normalizeXp(row.xp_reward)

  return {
    id: String(row.id),
    title: row.title ?? '',
    subject: row.subject ?? '',
    description: row.description ?? '',
    dueDate: normalizeDueDate(row.due_date),
    completed,
    monsterHp,
    xpReward,
    difficulty: difficultyFromHp(monsterHp),
    createdAt: row.created_at ?? null,
    // Отдельного completed_at в таблице нет, поэтому для сортировки
    // побеждённых используем время создания записи.
    completedAt: completed ? row.created_at ?? null : null,
    subtasks: sortSubtasks((row.subtasks ?? []).map(mapSubtaskRow)),
  }
}

function mapTaskToRow(task) {
  const difficulty = getDifficulty(task.difficulty)
  const monsterHp = normalizeHp(task.monsterHp ?? difficulty.hp)
  const xpReward = normalizeXp(task.xpReward ?? difficulty.xp)

  return {
    title: task.title,
    subject: task.subject,
    description: task.description ?? '',
    due_date: task.dueDate,
    status: task.completed ? COMPLETED_STATUS : ACTIVE_STATUS,
    monster_hp: monsterHp,
    xp_reward: xpReward,
  }
}

export async function fetchTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapRowToTask)
}

async function fetchTaskById(id) {
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_COLUMNS)
    .eq('id', id)
    .single()

  if (error) throw error
  return mapRowToTask(data)
}

async function insertSubtasks(taskId, subtasks) {
  const rows = (subtasks ?? [])
    .filter((item) => item.title?.trim())
    .map((item) => ({
      task_id: taskId,
      title: item.title.trim(),
      is_completed: Boolean(item.isCompleted),
    }))

  if (rows.length === 0) return

  const { error } = await supabase.from('subtasks').insert(rows)
  if (error) throw error
}

/**
 * Сохраняет подзадачи квеста: удаляет исчезнувшие, обновляет изменённые,
 * добавляет новые. Благодаря этому id существующих подзадач не меняются.
 */
async function syncSubtasks(taskId, nextSubtasks, previousSubtasks) {
  const next = nextSubtasks ?? []
  const previous = previousSubtasks ?? []

  const previousById = new Map(previous.map((item) => [String(item.id), item]))
  const keptIds = new Set(
    next.filter((item) => item.id).map((item) => String(item.id)),
  )

  const removedIds = previous
    .filter((item) => !keptIds.has(String(item.id)))
    .map((item) => item.id)

  if (removedIds.length > 0) {
    const { error } = await supabase.from('subtasks').delete().in('id', removedIds)
    if (error) throw error
  }

  const updates = []
  const inserts = []

  next.forEach((item) => {
    const title = item.title?.trim()
    if (!title) return

    if (!item.id) {
      inserts.push({
        task_id: taskId,
        title,
        is_completed: Boolean(item.isCompleted),
      })
      return
    }

    const previousItem = previousById.get(String(item.id))
    const changed =
      !previousItem ||
      previousItem.title !== title ||
      previousItem.isCompleted !== Boolean(item.isCompleted)

    if (changed) {
      updates.push({
        id: item.id,
        task_id: taskId,
        title,
        is_completed: Boolean(item.isCompleted),
      })
    }
  })

  if (updates.length > 0) {
    const { error } = await supabase
      .from('subtasks')
      .upsert(updates, { onConflict: 'id' })
    if (error) throw error
  }

  if (inserts.length > 0) {
    const { error } = await supabase.from('subtasks').insert(inserts)
    if (error) throw error
  }
}

export async function createTask(task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(mapTaskToRow(task))
    .select('id')
    .single()

  if (error) throw error

  await insertSubtasks(data.id, task.subtasks)
  return fetchTaskById(data.id)
}

export async function saveTask(id, task, previousSubtasks) {
  const { error } = await supabase
    .from('tasks')
    .update(mapTaskToRow(task))
    .eq('id', id)

  if (error) throw error

  await syncSubtasks(id, task.subtasks, previousSubtasks)
  return fetchTaskById(id)
}

export async function saveTaskStatus(id, completed) {
  const { data, error } = await supabase
    .from('tasks')
    .update({ status: completed ? COMPLETED_STATUS : ACTIVE_STATUS })
    .eq('id', id)
    .select(TASK_COLUMNS)
    .single()

  if (error) throw error
  return mapRowToTask(data)
}

export async function removeTask(id) {
  // Подзадачи удалятся автоматически благодаря on delete cascade.
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

/* ---------- Однократный перенос старых квестов из localStorage ---------- */

export function readLegacyTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (task) =>
        task &&
        typeof task === 'object' &&
        typeof task.title === 'string' &&
        task.title.trim() !== '' &&
        typeof task.dueDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate),
    )
  } catch (error) {
    console.warn('Не удалось прочитать старые квесты из localStorage:', error)
    return []
  }
}

export function isLegacyMigrationDone() {
  try {
    return localStorage.getItem(LEGACY_MIGRATION_KEY) === '1'
  } catch {
    return true
  }
}

export function markLegacyMigrationDone() {
  try {
    localStorage.setItem(LEGACY_MIGRATION_KEY, '1')
  } catch {
    // Если localStorage недоступен, просто не запоминаем отметку.
  }
}

export async function migrateLegacyTasks(legacyTasks) {
  const rows = legacyTasks.map((task) => ({
    ...mapTaskToRow({
      ...task,
      difficulty: task.difficulty ?? 'medium',
      monsterHp: task.monsterHp ?? getDifficulty('medium').hp,
      xpReward: task.xpReward ?? getDifficulty('medium').xp,
    }),
    created_at: task.createdAt || new Date().toISOString(),
  }))

  const { data, error } = await supabase
    .from('tasks')
    .insert(rows)
    .select(TASK_COLUMNS)

  if (error) throw error
  return (data ?? []).map(mapRowToTask)
}

/* ---------- Понятные сообщения об ошибках ---------- */

export function describeTaskError(error) {
  const details = error?.message || String(error || 'Неизвестная ошибка')
  const code = error?.code ?? ''
  const needsSetup =
    ['42P01', '42501', 'PGRST205'].includes(code) ||
    /permission denied|does not exist|schema cache|relation .*tasks/i.test(details)

  return {
    needsSetup,
    details,
    message: needsSetup
      ? 'База данных ещё не готова. Выполните SQL из файла supabase/setup.sql в Supabase → SQL Editor, затем нажмите «Повторить».'
      : 'Не удалось связаться с базой данных. Проверьте интернет-соединение и попробуйте снова.',
  }
}
