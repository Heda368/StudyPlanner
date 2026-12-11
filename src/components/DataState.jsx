import { CloudOff, DatabaseZap, RefreshCw } from 'lucide-react'

export function LoadingState() {
  return (
    <div className="data-state" role="status" aria-live="polite">
      <span className="data-spinner" aria-hidden="true" />
      <h2>Загружаем задания…</h2>
      <p>Соединяемся с облачной базой Supabase.</p>
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  const needsSetup = Boolean(error?.needsSetup)
  const Icon = needsSetup ? DatabaseZap : CloudOff

  return (
    <div className="data-state data-state-error" role="alert">
      <div className="data-state-icon">
        <Icon size={26} />
      </div>
      <h2>{needsSetup ? 'Остался один шаг' : 'Не удалось загрузить задания'}</h2>
      <p>{error?.message}</p>

      {error?.details && (
        <details className="data-state-details">
          <summary>Техническая информация</summary>
          <code>{error.details}</code>
        </details>
      )}

      <div className="data-state-actions">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RefreshCw size={16} />
          Повторить
        </button>
        {needsSetup && (
          <a
            className="btn btn-secondary"
            href="https://supabase.com/dashboard/project/hpcsjlsyvtiygtlaazop/sql/new"
            target="_blank"
            rel="noreferrer"
          >
            Открыть SQL Editor
          </a>
        )}
      </div>
    </div>
  )
}
