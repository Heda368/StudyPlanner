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
import { ChartColumnBig, ChartPie, Flame } from 'lucide-react'
import { DIFFICULTIES, normalizeDifficulty } from '../utils/rpg'

const PIE_COLORS = {
  defeated: '#d9b45b',
  active: '#b23a48',
}

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: '1px solid rgba(217, 180, 91, 0.42)',
  background: '#1b1519',
  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.5)',
  color: '#efe3cd',
  fontSize: 12,
}

const AXIS_TICK = { fontSize: 11, fill: '#a9987c' }
const GRID_STROKE = 'rgba(217, 180, 91, 0.14)'
const AXIS_LINE = 'rgba(217, 180, 91, 0.28)'

function truncateSubject(value) {
  return value.length > 14 ? `${value.slice(0, 13)}…` : value
}

export default function StatsView({ tasks, stats }) {
  const difficultyCounts = useMemo(() => {
    const counts = Object.fromEntries(DIFFICULTIES.map((option) => [option.value, 0]))
    tasks.forEach((task) => {
      counts[normalizeDifficulty(task.difficulty)] += 1
    })
    return counts
  }, [tasks])

  const bySubject = useMemo(() => {
    const map = new Map()

    tasks.forEach((task) => {
      const subject = task.subject?.trim() || 'Без предмета'
      const entry = map.get(subject) ?? { subject, active: 0, defeated: 0 }
      if (task.completed) entry.defeated += 1
      else entry.active += 1
      map.set(subject, entry)
    })

    const list = [...map.values()].sort(
      (a, b) =>
        b.active + b.defeated - (a.active + a.defeated) ||
        a.subject.localeCompare(b.subject, 'ru'),
    )

    if (list.length <= 8) return list

    const head = list.slice(0, 7)
    const rest = list.slice(7)
    head.push({
      subject: 'Другие',
      active: rest.reduce((sum, item) => sum + item.active, 0),
      defeated: rest.reduce((sum, item) => sum + item.defeated, 0),
    })
    return head
  }, [tasks])

  const pieData = [
    { name: 'Побеждены', value: stats.completed, color: PIE_COLORS.defeated },
    { name: 'В бою', value: stats.active, color: PIE_COLORS.active },
  ].filter((item) => item.value > 0)

  if (tasks.length === 0) {
    return (
      <section className="stats-view">
        <div className="chart-empty">
          <ChartPie size={28} />
          <h2>Летопись пока пуста</h2>
          <p>Примите первый вызов — и здесь появятся трофеи, опыт и графики.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="stats-view" aria-label="Статистика квестов">
      <div className="difficulty-summary">
        {DIFFICULTIES.map((option) => (
          <div
            key={option.value}
            className={`difficulty-summary-item diff-${option.tone}`}
          >
            <span className="difficulty-glyph" aria-hidden="true" />
            <strong>{difficultyCounts[option.value]}</strong>
            <span>{option.label.toLowerCase()} монстров</span>
          </div>
        ))}
        <div className="difficulty-summary-item is-doomed">
          <Flame size={15} />
          <strong>{stats.overdue}</strong>
          <span>атакуют героя</span>
        </div>
      </div>

      <div className="charts-grid">
        <article className="chart-card">
          <div className="chart-title">
            <span className="chart-icon">
              <ChartPie size={17} />
            </span>
            <div>
              <h2>Победы и открытые бои</h2>
              <p>Общий прогресс по всем квестам</p>
            </div>
          </div>

          <div
            className="chart-body pie-body"
            role="img"
            aria-label={`Побеждено ${stats.completed} монстров, в бою ${stats.active}`}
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
                  wrapperStyle={{ fontSize: 12, color: '#b9a684' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pie-center" aria-hidden="true">
              <strong>{stats.total}</strong>
              <span>квестов</span>
            </div>
          </div>
        </article>

        <article className="chart-card">
          <div className="chart-title">
            <span className="chart-icon">
              <ChartColumnBig size={17} />
            </span>
            <div>
              <h2>Монстры по предметам</h2>
              <p>Сколько квестов в бою и побеждено</p>
            </div>
          </div>

          <div
            className="chart-body"
            role="img"
            aria-label="Столбчатая диаграмма количества квестов по предметам"
          >
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={bySubject} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={GRID_STROKE} />
                <XAxis
                  dataKey="subject"
                  interval={0}
                  tickFormatter={truncateSubject}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: AXIS_LINE }}
                  height={54}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis
                  allowDecimals={false}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: 'rgba(217, 180, 91, 0.08)' }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={28}
                  iconType="circle"
                  iconSize={9}
                  wrapperStyle={{ fontSize: 12, color: '#b9a684' }}
                />
                <Bar
                  dataKey="active"
                  name="В бою"
                  stackId="tasks"
                  fill="#b23a48"
                  maxBarSize={44}
                />
                <Bar
                  dataKey="defeated"
                  name="Побеждены"
                  stackId="tasks"
                  fill="#d9b45b"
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
