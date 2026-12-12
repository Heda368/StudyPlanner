import { useEffect, useMemo, useState } from 'react'
import CalendarView from './components/CalendarView'
import ConfirmDialog from './components/ConfirmDialog'
import { ErrorState, LoadingState } from './components/DataState'
import HeroCard from './components/HeroCard'
import Sidebar from './components/Sidebar'
import StatsView from './components/StatsView'
import TaskList from './components/TaskList'
import TaskModal from './components/TaskModal'
import Toast from './components/Toast'
import Toolbar from './components/Toolbar'
import Topbar from './components/Topbar'
import ViewTabs from './components/ViewTabs'
import { useTasks } from './hooks/useTasks'
import { describeTaskError } from './services/tasksApi'
import { isOverdue } from './utils/date'
import { getDifficultyRank, getHeroStats } from './utils/rpg'

function sortTasks(list, sort) {
  const sorted = [...list]

  if (sort === 'created-desc') {
    return sorted.sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
    )
  }

  if (sort === 'difficulty') {
    return sorted.sort(
      (a, b) =>
        getDifficultyRank(a.difficulty) - getDifficultyRank(b.difficulty) ||
        a.dueDate.localeCompare(b.dueDate) ||
        (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
    )
  }

  return sorted.sort(
    (a, b) =>
      a.dueDate.localeCompare(b.dueDate) ||
      (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  )
}

export default function App() {
  const {
    tasks,
    loading,
    error,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    reload,
  } = useTasks()

  const [view, setView] = useState('upcoming')
  const [mode, setMode] = useState('list')
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('all')
  const [sort, setSort] = useState('due-asc')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length
    const overdue = tasks.filter((task) => isOverdue(task)).length

    return {
      total: tasks.length,
      completed,
      active: tasks.length - completed,
      overdue,
    }
  }, [tasks])

  const counts = useMemo(
    () => ({
      all: stats.total,
      upcoming: stats.active,
      completed: stats.completed,
    }),
    [stats],
  )

  const subjects = useMemo(
    () =>
      [...new Set(tasks.map((task) => task.subject).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'ru'),
      ),
    [tasks],
  )

  useEffect(() => {
    if (subject !== 'all' && !subjects.includes(subject)) {
      setSubject('all')
    }
  }, [subject, subjects])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3600)
    return () => clearTimeout(timer)
  }, [toast])

  const filteredTasks = useMemo(() => {
    let list = tasks

    if (view === 'upcoming') {
      list = list.filter((task) => !task.completed)
    } else if (view === 'completed') {
      list = list.filter((task) => task.completed)
    }

    if (subject !== 'all') {
      list = list.filter((task) => task.subject === subject)
    }

    const normalizedQuery = query.trim().toLowerCase()
    if (normalizedQuery) {
      list = list.filter((task) =>
        [task.title, task.subject, task.description].some((value) =>
          (value ?? '').toLowerCase().includes(normalizedQuery),
        ),
      )
    }

    return sortTasks(list, sort)
  }, [tasks, view, subject, query, sort])

  const hasFilters = query.trim() !== '' || subject !== 'all'

  function showToast(message, tone = 'success') {
    setToast({ id: Date.now(), message, tone })
  }

  async function handleSave(data) {
    if (saving) return
    setSaving(true)

    try {
      if (modal?.mode === 'edit' && modal.task) {
        await updateTask(modal.task.id, data)
        showToast('Квест обновлён')
      } else {
        await addTask(data)
        showToast(
          data.completed
            ? 'Квест сразу записан в зал славы'
            : 'Новый вызов принят. Монстр добавлен в журнал',
        )
      }
      setModal(null)
    } catch (saveError) {
      showToast(describeTaskError(saveError).message, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(id) {
    const task = tasks.find((item) => item.id === id)
    if (!task) return

    const before = getHeroStats(tasks)

    try {
      const updated = await toggleTask(id)
      const nextTasks = tasks.map((item) =>
        item.id === id ? { ...item, completed: updated.completed } : item,
      )
      const after = getHeroStats(nextTasks)

      if (updated.completed) {
        const gained = Math.max(0, after.totalXp - before.totalXp)
        if (after.level > before.level) {
          showToast(
            `Победа! +${gained} XP · Новый уровень: ${after.level}`,
            'level',
          )
        } else {
          showToast(`Монстр побеждён! +${gained} XP`)
        }
      } else {
        const lost = Math.max(0, before.totalXp - after.totalXp)
        showToast(`Монстр возвращён в бой. −${lost} XP`, 'info')
      }
    } catch (toggleError) {
      showToast(describeTaskError(toggleError).message, 'error')
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return
    setDeleting(true)

    try {
      await deleteTask(deleteTarget.id)
      setDeleteTarget(null)
      showToast('Квест вычеркнут из журнала')
    } catch (deleteError) {
      showToast(describeTaskError(deleteError).message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  function handleResetFilters() {
    setQuery('')
    setSubject('all')
  }

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        counts={counts}
        stats={stats}
        onChangeView={setView}
      />

      <main className="main">
        <HeroCard tasks={tasks} />

        <Topbar
          view={view}
          onAdd={() => setModal({ mode: 'create' })}
          disabled={loading}
        />

        <ViewTabs mode={mode} onChange={setMode} />

        {mode !== 'stats' && (
          <Toolbar
            query={query}
            onQueryChange={setQuery}
            subject={subject}
            onSubjectChange={setSubject}
            subjects={subjects}
            sort={sort}
            onSortChange={setSort}
            showSort={mode === 'list'}
          />
        )}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : mode === 'calendar' ? (
          <CalendarView
            tasks={filteredTasks}
            onToggle={handleToggle}
            onEdit={(task) => setModal({ mode: 'edit', task })}
            onDelete={setDeleteTarget}
          />
        ) : mode === 'stats' ? (
          <StatsView tasks={tasks} stats={stats} />
        ) : (
          <TaskList
            tasks={filteredTasks}
            view={view}
            totalCount={stats.total}
            hasFilters={hasFilters}
            onAdd={() => setModal({ mode: 'create' })}
            onResetFilters={handleResetFilters}
            onToggle={handleToggle}
            onEdit={(task) => setModal({ mode: 'edit', task })}
            onDelete={setDeleteTarget}
          />
        )}
      </main>

      {modal && (
        <TaskModal
          task={modal.task}
          subjects={subjects}
          saving={saving}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          task={deleteTarget}
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}

      <Toast toast={toast} />
    </div>
  )
}
