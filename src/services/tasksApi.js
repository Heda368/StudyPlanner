import { STORAGE_KEY } from '../constants'
import { supabase } from '../supabaseClient'

/*
 * Слой работы с таблицей public.tasks.
 *
 * В базе используются поля:
 *   id, title, subject, description, due_date, status, created_at
 *
 * В интерфейсе приложения задание остаётся в привычном виде:
 *   { id, title, subject, description, dueDate, completed, createdAt }
 */

const TASK_COLUMNS = 'id, title, subject, description, due_date, status, created_at'
const LEGACY_MIGRATION_KEY = 'study-planner.supabase-migrated.v1'

const COMPLETED_STATUS = 'completed'
const ACTIVE_STATUS = 'pending'

function normalizeDueDate(value) {
  if (typeof value !== 'string') return ''
  return value.slice(0, 10)
}

export function mapRowToTask(row) {
  const completed = String(row.status ?? '').toLowerCase() === COMPLETED_STATUS

  return {
    id: String(row.id),
    title: row.title ?? '',
    subject: row.subject ?? '',
    description: row.description ?? '',
    dueDate: normalizeDueDate(row.due_date),
    completed,
    createdAt: row.created_at ?? null,
    // Отдельного completed_at в таблице нет, поэтому для сортировки
    // выполненных используем время создания записи.
    completedAt: completed ? row.created_at ?? null : null,
  }
}

function mapTaskToRow(task) {
  return {
    title: task.title,
    subject: task.subject,
    description: task.description ?? '',
    due_date: task.dueDate,
    status: task.completed ? COMPLETED_STATUS : ACTIVE_STATUS,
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

export async function createTask(task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(mapTaskToRow(task))
    .select(TASK_COLUMNS)
    .single()

  if (error) throw error
  return mapRowToTask(data)
}

export async function saveTask(id, task) {
  const { data, error } = await supabase
    .from('tasks')
    .update(mapTaskToRow(task))
    .eq('id', id)
    .select(TASK_COLUMNS)
    .single()

  if (error) throw error
  return mapRowToTask(data)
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
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

/* ---------- Однократный перенос старых заданий из localStorage ---------- */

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
    console.warn('Не удалось прочитать старые задания из localStorage:', error)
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
    title: task.title.trim(),
    subject: task.subject?.trim() || 'Без предмета',
    description: task.description ?? '',
    due_date: task.dueDate,
    status: task.completed ? COMPLETED_STATUS : ACTIVE_STATUS,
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
