import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import toast from 'react-hot-toast'

export default function NoteModal({ initial, categories, onClose }) {
  const { user } = useAuthStore()
  const { addNote, updateNote } = useAppStore()
  const [form, setForm] = useState({
    title: '', content: '', category: '', tags: [], link: '',
  })
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (initial) setForm({ title: '', content: '', category: '', tags: [], link: '', ...initial })
  }, [initial])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-')
    if (!t || form.tags.includes(t)) return
    set('tags', [...form.tags, t])
    setTagInput('')
  }

  const removeTag = (t) => set('tags', form.tags.filter(x => x !== t))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Title required')
    setLoading(true)
    try {
      if (initial?.id) {
        await updateNote(user.uid, initial.id, form)
        toast.success('Note updated!')
      } else {
        await addNote(user.uid, form)
        toast.success('Note saved!')
      }
      onClose()
    } catch (err) { toast.error(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="p-6 border-b border-navy-700/30 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-white text-lg">
              {initial ? 'Edit Note' : 'Add Note'}
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">Save templates, prep notes, resources</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <XIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="field-group">
            <label className="label">Title *</label>
            <input className="input" placeholder="e.g. Google Referral Template, DP Patterns…"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="field-group">
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">None</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label className="label">Link (optional)</label>
              <input className="input" type="url" placeholder="https://…"
                value={form.link} onChange={e => set('link', e.target.value)} />
            </div>
          </div>

          <div className="field-group">
            <label className="label">Content</label>
            <textarea className="input resize-none h-48 text-sm font-body leading-relaxed"
              placeholder="Write your note, template, or resource here…"
              value={form.content} onChange={e => set('content', e.target.value)} />
          </div>

          <div className="field-group">
            <label className="label">Tags</label>
            <div className="flex gap-2">
              <input className="input flex-1" placeholder="Add tag and press Enter…"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} />
              <button type="button" onClick={addTag} className="btn-secondary px-4">Add</button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.tags.map(t => (
                  <span key={t} className="tag flex items-center gap-1">
                    #{t}
                    <button type="button" onClick={() => removeTag(t)} className="text-accent/60 hover:text-rose-400 transition-colors ml-0.5">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Spinner /> : initial ? 'Save Changes' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function XIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
}
function Spinner() {
  return <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" /><path d="M12 2a10 10 0 019.8 7.9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
}
