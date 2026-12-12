import { ArrowUpDown, BookOpen, Search, X } from 'lucide-react'
import { SORT_OPTIONS } from '../constants'

export default function Toolbar({
  query,
  onQueryChange,
  subject,
  onSubjectChange,
  subjects,
  sort,
  onSortChange,
  showSort = true,
}) {
  return (
    <div className="toolbar">
      <div className="search-field">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Найти квест по названию, предмету или описанию…"
          aria-label="Поиск квестов"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onQueryChange('')}
            aria-label="Очистить поиск"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="toolbar-selects">
        <div className="select-field">
          <BookOpen size={16} className="select-icon" />
          <select
            value={subject}
            onChange={(event) => onSubjectChange(event.target.value)}
            aria-label="Фильтр по предмету"
          >
            <option value="all">Все предметы</option>
            {subjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {showSort && (
          <div className="select-field">
            <ArrowUpDown size={16} className="select-icon" />
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              aria-label="Сортировка квестов"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  )
}
