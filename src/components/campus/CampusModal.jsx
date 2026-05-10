import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { STATUSES, RESUME_VERSIONS } from '../shared/StatusBadge'
import toast from 'react-hot-toast'

const ROUNDS = ['OA', 'Technical', 'HR', 'Final']
const DEFAULT = {
  company: '', role: '', ctc: '', driveDate: '', status: 'Applied',
  resume: '', notes: '',
  rounds: { OA: { done: false, note: '' }, Technical: { done: false, note: '' }, HR: { done: false, note: '' }, Final: { done: false, note: '' } },
}

export default function CampusModal({ initial, onClose }) {
  const { user } = useAuthStore()
  const { addCampus, updateCampus } = useAppStore()
  const [form, setForm] = useState(initial || DEFAULT)
  const [loading, setLoading] = useState(false)
  const [activeRound, setActiveRound] = useState(null)

  useEffect(() => {
    if (initial) setForm({ ...DEFAULT, ...initial, rounds: { ...DEFAULT.rounds, ...(initial.rounds || {}) } })
  }, [initial])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setRound = (r, k, v) => setForm(f => ({
    ...f, rounds: { ...f.rounds, [r]: { ...f.rounds[r], [k]: v } }
  }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.company.trim()) return toast.error('Company name required')
    setLoading(true)
    try {
      if (initial?.id) {
        await updateCampus(user.uid, initial.id, form)
        toast.success('Updated!')
      } else {
        await addCampus(user.uid, form)
        toast.success('Campus drive added!')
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
              {initial ? 'Edit Campus Drive' : 'Add Campus Drive'}
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">On-campus recruitment tracking</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <XIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Basic info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field-group">
              <label className="label">Company *</label>
              <input className="input" placeholder="Google, Amazon…" value={form.company} onChange={e => set('company', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Role</label>
              <input className="input" placeholder="SDE-1, Data Engineer…" value={form.role} onChange={e => set('role', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="field-group">
              <label className="label">CTC / Stipend</label>
              <input className="input" placeholder="12 LPA, ₹50k/mo" value={form.ctc} onChange={e => set('ctc', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Drive Date</label>
              <input type="date" className="input" value={form.driveDate} onChange={e => set('driveDate', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="label">Resume Version</label>
            <select className="input" value={form.resume} onChange={e => set('resume', e.target.value)}>
              <option value="">Select resume…</option>
              {RESUME_VERSIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Round tracker */}
          <div>
            <label className="label mb-3">Round Tracker</label>
            <div className="flex gap-2 mb-3 flex-wrap">
              {ROUNDS.map(r => (
                <button key={r} type="button"
                  onClick={() => setActiveRound(activeRound === r ? null : r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all duration-200 flex items-center gap-1.5
                    ${form.rounds[r]?.done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'glass text-gray-400'}
                    ${activeRound === r ? 'ring-2 ring-accent/50' : ''}`}>
                  {form.rounds[r]?.done && <span>✓</span>}
                  {r}
                </button>
              ))}
            </div>
            {activeRound && (
              <div className="glass-light rounded-xl p-4 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-white text-sm">{activeRound} Round</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-gray-400">Completed</span>
                    <div className="relative">
                      <input type="checkbox" className="sr-only peer"
                        checked={form.rounds[activeRound]?.done || false}
                        onChange={e => setRound(activeRound, 'done', e.target.checked)} />
                      <div className="w-9 h-5 bg-navy-800 rounded-full peer peer-checked:bg-accent transition-all" />
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all peer-checked:translate-x-4" />
                    </div>
                  </label>
                </div>
                <div className="field-group">
                  <label className="label">Round Notes</label>
                  <textarea className="input resize-none h-20 text-xs"
                    placeholder={`e.g. "Asked DP on trees", "HR asked about relocation"…`}
                    value={form.rounds[activeRound]?.note || ''}
                    onChange={e => setRound(activeRound, 'note', e.target.value)} />
                </div>
              </div>
            )}
          </div>

          {/* General notes */}
          <div className="field-group">
            <label className="label">General Notes</label>
            <textarea className="input resize-none h-20 text-xs"
              placeholder="Any additional notes about this company or drive…"
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Spinner /> : initial ? 'Save Changes' : 'Add Drive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function XIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
}
function Spinner() {
  return <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/><path d="M12 2a10 10 0 019.8 7.9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
}
