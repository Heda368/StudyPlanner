import { useEffect } from 'react'
import { Skull } from 'lucide-react'

export default function ConfirmDialog({ task, busy = false, onCancel, onConfirm }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onCancel()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onCancel, busy])

  function handleOverlayMouseDown(event) {
    if (event.target === event.currentTarget && !busy) onCancel()
  }

  return (
    <div className="modal-overlay" onMouseDown={handleOverlayMouseDown}>
      <div
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
      >
        <div className="confirm-icon">
          <Skull size={24} />
        </div>
        <h2 id="confirm-title">Удалить квест?</h2>
        <p id="confirm-text">
          Квест <strong>«{task.title}»</strong> будет вычеркнут из журнала без
          возможности восстановления.
        </p>
        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={busy}
            autoFocus
          >
            Отмена
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Удаляем…' : 'Удалить'}
          </button>
        </div>
      </div>
    </div>
  )
}
