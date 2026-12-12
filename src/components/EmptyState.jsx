import { ScrollText, SearchX, Swords } from 'lucide-react'

export default function EmptyState({ icon: Icon, title, text, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={28} />
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          <Swords size={17} />
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export function SearchEmpty({ onReset }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <SearchX size={28} />
      </div>
      <h2>Ничего не найдено</h2>
      <p>Попробуйте изменить поисковый запрос или сбросить фильтры.</p>
      <button type="button" className="btn btn-secondary" onClick={onReset}>
        Сбросить фильтры
      </button>
    </div>
  )
}

export function FirstTaskEmpty({ onAdd }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <ScrollText size={28} />
      </div>
      <h2>Журнал квестов пуст</h2>
      <p>Примите первый вызов — и в журнале появится ваш первый монстр.</p>
      <button type="button" className="btn btn-primary" onClick={onAdd}>
        <Swords size={17} />
        Принять вызов
      </button>
    </div>
  )
}
