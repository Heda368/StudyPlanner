import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createTask,
  describeTaskError,
  fetchTasks,
  isLegacyMigrationDone,
  markLegacyMigrationDone,
  migrateLegacyTasks,
  readLegacyTasks,
  removeTask,
  saveTask,
  saveTaskStatus,
} from '../services/tasksApi'

/**
 * Хук хранит задания и синхронизирует их с таблицей public.tasks в Supabase.
 *
 * При первом запуске новой версии старые задания из localStorage один раз
 * переносятся в базу, чтобы ничего не потерялось. Дальше localStorage не
 * используется — источником данных является только Supabase.
 */
export function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const startedRef = useRef(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      let list = await fetchTasks()

      if (!isLegacyMigrationDone()) {
        if (list.length > 0) {
          // В базе уже есть задания — старые локальные данные не дублируем.
          markLegacyMigrationDone()
        } else {
          const legacyTasks = readLegacyTasks()
          if (legacyTasks.length > 0) {
            list = await migrateLegacyTasks(legacyTasks)
          }
          markLegacyMigrationDone()
        }
      }

      setTasks(list)
    } catch (loadError) {
      setError(describeTaskError(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Защита от повторного запроса в React StrictMode.
    if (startedRef.current) return
    startedRef.current = true
    load()
  }, [load])

  async function addTask(data) {
    const task = await createTask(data)
    setTasks((current) => [task, ...current])
    return task
  }

  async function updateTask(id, data) {
    const previous = tasks.find((item) => item.id === id)
    const task = await saveTask(id, data, previous?.subtasks)

    setTasks((current) =>
      current.map((item) => {
        if (item.id !== id) return item

        return {
          ...task,
          completedAt: task.completed
            ? item.completedAt ?? new Date().toISOString()
            : null,
        }
      }),
    )

    return task
  }

  async function toggleTask(id) {
    const task = tasks.find((item) => item.id === id)
    if (!task) return null

    const nextCompleted = !task.completed
    const updated = await saveTaskStatus(id, nextCompleted)
    const completedAt = nextCompleted ? new Date().toISOString() : null

    setTasks((current) =>
      current.map((item) =>
        item.id === id ? { ...updated, completedAt } : item,
      ),
    )

    return updated
  }

  async function deleteTask(id) {
    await removeTask(id)
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  return {
    tasks,
    loading,
    error,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    reload: load,
  }
}
