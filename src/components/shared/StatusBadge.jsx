export const STATUSES = ['Applied', 'Shortlisted', 'OA', 'Interview', 'Offer', 'Rejected']

export const STATUS_CLASS = {
  Applied: 'badge-applied',
  Shortlisted: 'badge-shortlisted',
  OA: 'badge-oa',
  Interview: 'badge-interview',
  Offer: 'badge-offer',
  Rejected: 'badge-rejected',
}

export const STATUS_DOT = {
  Applied: 'bg-gray-400',
  Shortlisted: 'bg-blue-400',
  OA: 'bg-purple-400',
  Interview: 'bg-yellow-400',
  Offer: 'bg-emerald-400',
  Rejected: 'bg-rose-400',
}

export function StatusBadge({ status }) {
  return <span className={STATUS_CLASS[status] || 'badge-applied'}>{status}</span>
}

export function StatusDot({ status }) {
  return <span className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_DOT[status] || 'bg-gray-400'}`} />
}

export function daysUntil(dateStr) {
  if (!dateStr) return null
  const diff = new Date(dateStr) - new Date()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function CountdownBadge({ date }) {
  if (!date) return null
  const days = daysUntil(date)
  if (days === null) return null
  const cls = days < 0
    ? 'text-rose-400 bg-rose-500/10'
    : days <= 1
    ? 'text-red-400 bg-red-500/10 animate-pulse'
    : days <= 3
    ? 'text-orange-400 bg-orange-500/10'
    : days <= 7
    ? 'text-yellow-400 bg-yellow-500/10'
    : 'text-gray-400 bg-gray-500/10'

  return (
    <span className={`text-xs px-2 py-0.5 rounded-md font-mono ${cls}`}>
      {days < 0 ? `${Math.abs(days)}d ago` : days === 0 ? 'Today!' : `${days}d`}
    </span>
  )
}

export const RESUME_VERSIONS = ['Resume v1', 'Resume v2', 'Resume v3 (Latest)', 'SWE Focused', 'DS Focused', 'Custom']

export const KANBAN_COLS = ['Applied', 'Shortlisted', 'OA', 'Interview', 'Offer', 'Rejected']
