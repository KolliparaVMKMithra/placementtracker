import { useState, useMemo } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { StatusBadge, CountdownBadge, STATUSES, RESUME_VERSIONS, KANBAN_COLS } from '../shared/StatusBadge'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import CampusModal from './CampusModal'

export default function CampusTab() {
  const { user } = useAuthStore()
  const { campusApps, deleteCampus } = useAppStore()
  const [view, setView] = useState('table') // table | kanban
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const filtered = useMemo(() => {
    return campusApps.filter(a => {
      const q = search.toLowerCase()
      const matchSearch = !q || a.company?.toLowerCase().includes(q) || a.role?.toLowerCase().includes(q)
      const matchStatus = filterStatus === 'All' || a.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [campusApps, search, filterStatus])

  const handleDelete = async (app) => {
    if (!confirm(`Delete ${app.company}?`)) return
    await deleteCampus(user.uid, app.id, app.company)
    toast.success('Deleted')
  }

  const exportCSV = () => {
    const headers = ['Company', 'Role', 'CTC', 'Drive Date', 'Status', 'Resume', 'Notes']
    const rows = campusApps.map(a => [a.company, a.role, a.ctc, a.driveDate, a.status, a.resume, a.notes?.replace(/,/g, ';')])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'campus_applications.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Exported CSV')
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            🏫 Campus Placements
            <span className="px-2 py-0.5 rounded-lg bg-accent/15 text-accent-light text-sm font-mono">{campusApps.length}</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Track all on-campus recruitment drives</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV} className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5">
            <DownloadIcon size={14} /> Export CSV
          </button>
          <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary text-xs px-4 py-2">
            + Add Drive
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="input pl-8 text-sm" placeholder="Search company, role…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', ...STATUSES].map(s => (
            <button key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all duration-200 ${filterStatus === s ? 'bg-accent text-white' : 'glass text-gray-400 hover:text-white'}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-1 ml-auto glass rounded-lg p-1">
          <button onClick={() => setView('table')} className={`px-3 py-1 rounded-md text-xs font-display transition-all ${view === 'table' ? 'bg-accent text-white' : 'text-gray-400'}`}>Table</button>
          <button onClick={() => setView('kanban')} className={`px-3 py-1 rounded-md text-xs font-display transition-all ${view === 'kanban' ? 'bg-accent text-white' : 'text-gray-400'}`}>Kanban</button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState onAdd={() => { setEditing(null); setShowModal(true) }} />
      ) : view === 'table' ? (
        <TableView data={filtered} onEdit={(a) => { setEditing(a); setShowModal(true) }} onDelete={handleDelete} />
      ) : (
        <KanbanView data={filtered} onEdit={(a) => { setEditing(a); setShowModal(true) }} onDelete={handleDelete} />
      )}

      {showModal && (
        <CampusModal
          initial={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
        />
      )}
    </div>
  )
}

function TableView({ data, onEdit, onDelete }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-navy-700/50">
              {['Company', 'Role', 'CTC', 'Drive Date', 'Status', 'Resume', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(app => (
              <tr key={app.id} className="table-row">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-display font-medium text-white">{app.company}</p>
                    {app.notes && <p className="text-gray-600 text-xs truncate max-w-[140px]">{app.notes}</p>}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-300">{app.role}</td>
                <td className="px-4 py-3">
                  {app.ctc && <span className="tag">{app.ctc}</span>}
                </td>
                <td className="px-4 py-3">
                  {app.driveDate && (
                    <div className="flex flex-col gap-1">
                      <span className="text-gray-300 text-xs font-mono">{app.driveDate}</span>
                      <CountdownBadge date={app.driveDate} />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                <td className="px-4 py-3">
                  {app.resume && <span className="text-gray-400 text-xs">{app.resume}</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => onEdit(app)} className="btn-ghost p-2"><PencilIcon size={14} /></button>
                    <button onClick={() => onDelete(app)} className="btn-ghost p-2 hover:text-rose-400"><TrashIcon size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function KanbanView({ data, onEdit, onDelete }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
      {KANBAN_COLS.map(col => {
        const cards = data.filter(a => a.status === col)
        return (
          <div key={col} className="kanban-col min-w-[220px]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-display font-semibold text-sm text-white">{col}</span>
              <span className="text-xs font-mono text-gray-500 bg-navy-800 px-2 py-0.5 rounded-md">{cards.length}</span>
            </div>
            {cards.length === 0 && (
              <div className="py-6 text-center text-gray-600 text-xs">No applications</div>
            )}
            {cards.map(app => (
              <div key={app.id} className="kanban-card" onClick={() => onEdit(app)}>
                <p className="font-display font-semibold text-white text-sm">{app.company}</p>
                <p className="text-gray-400 text-xs mt-0.5">{app.role}</p>
                {app.ctc && <span className="tag mt-2 inline-block">{app.ctc}</span>}
                {app.driveDate && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <CalIcon size={12} className="text-gray-500" />
                    <CountdownBadge date={app.driveDate} />
                  </div>
                )}
                <div className="flex gap-1 mt-2 justify-end">
                  <button onClick={e => { e.stopPropagation(); onDelete(app) }}
                    className="text-gray-600 hover:text-rose-400 transition-colors p-0.5">
                    <TrashIcon size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="card flex flex-col items-center py-16 text-center">
      <div className="text-5xl mb-4 animate-bounce-subtle">🏫</div>
      <h3 className="font-display font-bold text-white text-lg mb-2">No campus drives yet</h3>
      <p className="text-gray-500 text-sm mb-6">Start tracking your on-campus recruitment drives</p>
      <button onClick={onAdd} className="btn-primary">+ Add First Drive</button>
    </div>
  )
}

function SearchIcon({ size = 16, className = '' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
}
function PencilIcon({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
}
function TrashIcon({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
}
function DownloadIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
}
function CalIcon({ size = 14, className = '' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
}
