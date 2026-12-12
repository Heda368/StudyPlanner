import { AlertCircle, CheckCircle2, Info, Trophy } from 'lucide-react'

export default function Toast({ toast }) {
  if (!toast) return null

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : toast.tone === 'level'
          ? Trophy
          : CheckCircle2

  return (
    <div className={`toast toast-${toast.tone ?? 'success'}`} role="status" aria-live="polite">
      <Icon size={18} />
      <span>{toast.message}</span>
    </div>
  )
}
