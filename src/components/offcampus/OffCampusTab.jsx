import { useState, useMemo } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { StatusBadge, CountdownBadge, STATUSES, KANBAN_COLS } from '../shared/StatusBadge'
import toast from 'react-hot-toast'
import OffCampusModal from './OffCampusModal'

export default function OffCampusTab() {
  const { user } = useAuthStore()
  const { offCampusApps, deleteOffCampus } = useAppStore()
  const [view, setView] = useState('table')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterReferral, setFilterReferral] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const filtered = useMemo(() => {
    return offCampusApps.filter(a => {
      const q = search.toLowerCase()
      const matchSearch = !q || a.company?.toLowerCase().includes(q) || a.role?.toLowerCase().includes(q)
      const matchStatus = filterStatus === 'All' || a.status === filterStatus
      const matchRef = filterReferral === 'All' ||
        (filterReferral === 'With Referral' && a.referral?.requested) ||
        (filterReferral === 'No Referral' && !a.referral?.requested)
      return matchSearch && matchStatus && matchRef
    })
  }, [offCampusApps, search, filterStatus, filterReferral])

  const handleDelete = async (app) => {
    if (!confirm(`Delete ${app.company}?`)) return
    await deleteOffCampus(user.uid, app.id, app.company)
    toast.success('Deleted')
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            🌐 Off-Campus Applications
            <span className="px-2 py-0.5 rounded-lg bg-accent/15 text-accent-light text-sm font-mono">{offCampusApps.length}</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Independent applications with referral tracking</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary text-xs px-4 py-2">
          + Add Application
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xs">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input className="input pl-8 text-sm" placeholder="Search company, role…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 ml-auto glass rounded-lg p-1">
            <button onClick={() => setView('table')} className={`px-3 py-1 rounded-md text-xs font-display transition-all ${view === 'table' ? 'bg-accent text-white' : 'text-gray-400'}`}>Table</button>
            <button onClick={() => setView('kanban')} className={`px-3 py-1 rounded-md text-xs font-display transition-all ${view === 'kanban' ? 'bg-accent text-white' : 'text-gray-400'}`}>Kanban</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all ${filterStatus === s ? 'bg-accent text-white' : 'glass text-gray-400 hover:text-white'}`}>
              {s}
            </button>
          ))}
          <div className="w-px bg-navy-700 mx-1" />
          {['All', 'With Referral', 'No Referral'].map(r => (
            <button key={r} onClick={() => setFilterReferral(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all ${filterReferral === r ? 'bg-purple-500 text-white' : 'glass text-gray-400 hover:text-white'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState onAdd={() => { setEditing(null); setShowModal(true) }} />
      ) : view === 'table' ? (
        <TableView data={filtered} onEdit={(a) => { setEditing(a); setShowModal(true) }} onDelete={handleDelete} />
      ) : (
        <KanbanView data={filtered} onEdit={(a) => { setEditing(a); setShowModal(true) }} onDelete={handleDelete} />
      )}

      {showModal && (
        <OffCampusModal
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
              {['Company', 'Role', 'Applied', 'Deadline', 'Status', 'Referral', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(app => (
              <tr key={app.id} className="table-row">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-display font-medium text-white">{app.company}</p>
                    {app.jdLink && (
                      <a href={app.jdLink} target="_blank" rel="noreferrer"
                        className="text-accent-light text-xs hover:underline" onClick={e => e.stopPropagation()}>
                        JD ↗
                      </a>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-300">{app.role}</td>
                <td className="px-4 py-3 text-gray-500 text-xs font-mono">{app.appliedDate || '—'}</td>
                <td className="px-4 py-3">
                  {app.deadline ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-gray-300 text-xs font-mono">{app.deadline}</span>
                      <CountdownBadge date={app.deadline} />
                    </div>
                  ) : '—'}
                </td>
                <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                <td className="px-4 py-3">
                  {app.referral?.requested ? (
                    <div className="flex flex-col gap-0.5">
                      <span className={`text-xs px-2 py-0.5 rounded-md font-mono inline-block w-fit
                        ${app.referral.status === 'Confirmed' ? 'bg-emerald-500/20 text-emerald-300' :
                          app.referral.status === 'No Response' ? 'bg-rose-500/20 text-rose-300' :
                          'bg-yellow-500/20 text-yellow-300'}`}>
                        {app.referral.status || 'Requested'}
                      </span>
                      {app.referral.person && <span className="text-gray-600 text-xs">{app.referral.person}</span>}
                    </div>
                  ) : (
                    <span className="text-gray-600 text-xs">—</span>
                  )}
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
            {cards.length === 0 && <div className="py-6 text-center text-gray-600 text-xs">No applications</div>}
            {cards.map(app => (
              <div key={app.id} className="kanban-card" onClick={() => onEdit(app)}>
                <p className="font-display font-semibold text-white text-sm">{app.company}</p>
                <p className="text-gray-400 text-xs mt-0.5">{app.role}</p>
                {app.referral?.requested && (
                  <span className="tag mt-2 inline-block">
                    {app.referral.platform || 'Referral'}
                  </span>
                )}
                {app.deadline && <div className="mt-2"><CountdownBadge date={app.deadline} /></div>}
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
      <div className="text-5xl mb-4 animate-bounce-subtle">🌐</div>
      <h3 className="font-display font-bold text-white text-lg mb-2">No off-campus applications</h3>
      <p className="text-gray-500 text-sm mb-6">Track applications with referral management</p>
      <button onClick={onAdd} className="btn-primary">+ Add Application</button>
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
