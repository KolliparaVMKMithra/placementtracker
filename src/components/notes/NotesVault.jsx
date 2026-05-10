import { useState, useMemo } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import toast from 'react-hot-toast'
import NoteModal from './NoteModal'

const CATEGORIES = ['All', 'Referral Template', 'Resume', 'Cover Letter', 'DSA Notes', 'HR Questions', 'System Design', 'Sticky Note', 'Other']

const TAG_COLORS = {
  'Referral Template': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Resume': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Cover Letter': 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  'DSA Notes': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  'HR Questions': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  'System Design': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  'Sticky Note': 'bg-lime-500/20 text-lime-300 border-lime-500/30',
  'Other': 'bg-gray-500/20 text-gray-300 border-gray-500/30',
}

export default function NotesVault() {
  const { user } = useAuthStore()
  const { notes, deleteNote } = useAppStore()
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [copied, setCopied] = useState(null)

  const filtered = useMemo(() => {
    return notes.filter(n => {
      const q = search.toLowerCase()
      const matchSearch = !q || n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
      const matchCat = category === 'All' || n.category === category
      return matchSearch && matchCat
    })
  }, [notes, search, category])

  const handleDelete = async (note) => {
    if (!confirm(`Delete "${note.title}"?`)) return
    await deleteNote(user.uid, note.id, note.title)
    toast.success('Deleted')
  }

  const handleCopy = (note) => {
    navigator.clipboard.writeText(note.content || '')
    setCopied(note.id)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            📚 Notes & Resources Vault
            <span className="px-2 py-0.5 rounded-lg bg-accent/15 text-accent-light text-sm font-mono">{notes.length}</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Templates, prep notes, and resources</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary text-xs px-4 py-2">
          + Add Note
        </button>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input pl-8 text-sm" placeholder="Search notes…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all ${category === c ? 'bg-accent text-white' : 'glass text-gray-400 hover:text-white'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <div className="text-5xl mb-4 animate-bounce-subtle">📝</div>
          <h3 className="font-display font-bold text-white text-lg mb-2">
            {search || category !== 'All' ? 'No matching notes' : 'Your vault is empty'}
          </h3>
          <p className="text-gray-500 text-sm mb-6">
            {search || category !== 'All' ? 'Try adjusting filters' : 'Save referral templates, prep notes, and more'}
          </p>
          {!search && category === 'All' && (
            <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">+ Add First Note</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(note => (
            <NoteCard
              key={note.id}
              note={note}
              copied={copied === note.id}
              onCopy={() => handleCopy(note)}
              onEdit={() => { setEditing(note); setShowModal(true) }}
              onDelete={() => handleDelete(note)}
              tagColors={TAG_COLORS}
            />
          ))}
        </div>
      )}

      {showModal && (
        <NoteModal
          initial={editing}
          categories={CATEGORIES.slice(1)}
          onClose={() => { setShowModal(false); setEditing(null) }}
        />
      )}
    </div>
  )
}

function NoteCard({ note, copied, onCopy, onEdit, onDelete, tagColors }) {
  const [expanded, setExpanded] = useState(false)
  const preview = note.content?.length > 200 ? note.content.slice(0, 200) + '…' : note.content

  return (
    <div className="card flex flex-col gap-3 hover-lift">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-white text-sm truncate">{note.title}</h3>
          {note.category && (
            <span className={`badge border mt-1 ${tagColors[note.category] || tagColors.Other}`}>
              {note.category}
            </span>
          )}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button onClick={onCopy} title="Copy content"
            className={`btn-ghost p-1.5 transition-colors ${copied ? 'text-emerald-400' : ''}`}>
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
          </button>
          <button onClick={onEdit} className="btn-ghost p-1.5"><PencilIcon size={14} /></button>
          <button onClick={onDelete} className="btn-ghost p-1.5 hover:text-rose-400"><TrashIcon size={14} /></button>
        </div>
      </div>

      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {note.tags.map(t => <span key={t} className="tag text-[10px]">#{t}</span>)}
        </div>
      )}

      <div className="flex-1">
        <p className="text-gray-400 text-xs leading-relaxed whitespace-pre-wrap font-body">
          {expanded ? note.content : preview}
        </p>
        {note.content?.length > 200 && (
          <button onClick={() => setExpanded(e => !e)} className="text-accent-light text-xs mt-1 hover:underline">
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>

      {note.link && (
        <a href={note.link} target="_blank" rel="noreferrer"
          className="text-accent-light text-xs hover:underline flex items-center gap-1">
          <LinkIcon size={12} />
          {note.link.length > 50 ? note.link.slice(0, 50) + '…' : note.link}
        </a>
      )}

      <p className="text-gray-600 text-[10px] font-mono mt-auto">
        {note.updatedAt ? new Date(note.updatedAt).toLocaleDateString() : ''}
      </p>
    </div>
  )
}

function SearchIcon({ size = 16, className = '' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
}
function CopyIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
}
function CheckIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
}
function PencilIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
}
function TrashIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
}
function LinkIcon({ size = 12 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
}
