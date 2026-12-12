import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartColumnBig, ChartPie, TriangleAlert } from 'lucide-react'
import { PRIORITY_OPTIONS, normalizePriority } from '../utils/priority'

const PIE_COLORS = {
  completed: '#6f7d66',
  active: '#b77c69',
}

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid #e2d8c9',
  background: '#fbf9f4',
  boxShadow: '0 12px 30px rgba(81, 74, 67, 0.14)',
  color: '#514a43',
  fontSize: 12,
}

function truncateSubject(value) {
  return value.length > 14 ? `${value.slice(0, 13)}…` : value
}

export default function StatsView({ tasks, stats }) {
  const priorityCounts = useMemo(() => {
    const counts = Object.fromEntries(
      PRIORITY_OPTIONS.map((option) => [option.value, 0]),
    )
    tasks.forEach((task) => {
      counts[normalizePriority(task.priority)] += 1
    })
    return counts
  }, [tasks])

  const bySubject = useMemo(() => {
    const map = new Map()

    tasks.forEach((task) => {
      const subject = task.subject?.trim() || 'Без предмета'
      const entry = map.get(subject) ?? { subject, active: 0, completed: 0 }
      if (task.completed) entry.completed += 1
      else entry.active += 1
      map.set(subject, entry)
    })

    const list = [...map.values()].sort(
      (a, b) =>
        b.active + b.completed - (a.active + a.completed) ||
        a.subject.localeCompare(b.subject, 'ru'),
    )

    if (list.length <= 8) return list

    const head = list.slice(0, 7)
    const rest = list.slice(7)
    head.push({
      subject: 'Другие',
      active: rest.reduce((sum, item) => sum + item.active, 0),
      completed: rest.reduce((sum, item) => sum + item.completed, 0),
    })
    return head
  }, [tasks])

  const pieData = [
    { name: 'Выполнено', value: stats.completed, color: PIE_COLORS.completed },
    { name: 'В процессе', value: stats.active, color: PIE_COLORS.active },
  ].filter((item) => item.value > 0)

  if (tasks.length === 0) {
    return (
      <section className="stats-view">
        <div className="chart-empty">
          <ChartPie size={28} />
          <h2>Пока нет данных для статистики</h2>
          <p>Добавьте первое задание — и здесь появятся графики прогресса.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="stats-view" aria-label="Статистика по заданиям">
      <div className="priority-summary">
        {PRIORITY_OPTIONS.map((option) => (
          <div
            key={option.value}
            className={`priority-summary-item priority-${option.tone}`}
          >
            <span className="priority-dot" aria-hidden="true" />
            <strong>{priorityCounts[option.value]}</strong>
            <span>{option.value} приоритет</span>
          </div>
        ))}
        <div className="priority-summary-item priority-overdue">
          <TriangleAlert size={15} />
          <strong>{stats.overdue}</strong>
          <span>просрочено</span>
        </div>
      </div>

      <div className="charts-grid">
        <article className="chart-card">
          <div className="chart-title">
            <span className="chart-icon">
              <ChartPie size={17} />
            </span>
            <div>
              <h2>Выполнено и в процессе</h2>
              <p>Общий прогресс по всем заданиям</p>
            </div>
          </div>

          <div
            className="chart-body pie-body"
            role="img"
            aria-label={`Выполнено ${stats.completed} заданий, в процессе ${stats.active}`}
          >
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={96}
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend
                  verticalAlign="bottom"
                  height={30}
                  iconType="circle"
                  iconSize={9}
                  wrapperStyle={{ fontSize: 12, color: '#6b6259' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pie-center" aria-hidden="true">
              <strong>{stats.total}</strong>
              <span>заданий</span>
            </div>
          </div>
        </article>

        <article className="chart-card">
          <div className="chart-title">
            <span className="chart-icon">
              <ChartColumnBig size={17} />
            </span>
            <div>
              <h2>Задания по предметам</h2>
              <p>Сколько задач в работе и выполнено</p>
            </div>
          </div>

          <div
            className="chart-body"
            role="img"
            aria-label="Столбчатая диаграмма количества заданий по предметам"
          >
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={bySubject} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2d8c9" />
                <XAxis
                  dataKey="subject"
                  interval={0}
                  tickFormatter={truncateSubject}
                  tick={{ fontSize: 11, fill: '#756b5f' }}
                  tickLine={false}
                  axisLine={{ stroke: '#d5c8b5' }}
                  height={54}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#756b5f' }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: 'rgba(130, 144, 120, 0.08)' }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={28}
                  iconType="circle"
                  iconSize={9}
                  wrapperStyle={{ fontSize: 12, color: '#6b6259' }}
                />
                <Bar
                  dataKey="active"
                  name="В работе"
                  stackId="tasks"
                  fill="#b77c69"
                  maxBarSize={44}
                />
                <Bar
                  dataKey="completed"
                  name="Выполнено"
                  stackId="tasks"
                  fill="#829078"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  )
}
