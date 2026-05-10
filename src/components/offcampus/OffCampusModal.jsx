import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { STATUSES, RESUME_VERSIONS } from '../shared/StatusBadge'
import toast from 'react-hot-toast'

const PLATFORMS = ['LinkedIn', 'Email', 'Cold DM', 'Twitter', 'GitHub', 'Other']
const REFERRAL_STATUSES = ['Requested', 'Confirmed', 'No Response']

const DEFAULT = {
  company: '', role: '', jdLink: '', portalLink: '',
  appliedDate: new Date().toISOString().split('T')[0],
  deadline: '', status: 'Applied', resume: '', notes: '',
  referral: {
    requested: false, platform: '', person: '', linkedinUrl: '',
    status: 'Requested', dateSent: '',
  },
}

export default function OffCampusModal({ initial, onClose }) {
  const { user } = useAuthStore()
  const { addOffCampus, updateOffCampus } = useAppStore()
  const [form, setForm] = useState(initial || DEFAULT)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (initial) setForm({ ...DEFAULT, ...initial, referral: { ...DEFAULT.referral, ...(initial.referral || {}) } })
  }, [initial])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setRef = (k, v) => setForm(f => ({ ...f, referral: { ...f.referral, [k]: v } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.company.trim()) return toast.error('Company name required')
    setLoading(true)
    try {
      if (initial?.id) {
        await updateOffCampus(user.uid, initial.id, form)
        toast.success('Updated!')
      } else {
        await addOffCampus(user.uid, form)
        toast.success('Application added!')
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
              {initial ? 'Edit Application' : 'Add Off-Campus Application'}
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">Track with referral management</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <XIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Company + Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field-group">
              <label className="label">Company *</label>
              <input className="input" placeholder="Google, Stripe, Zepto…" value={form.company} onChange={e => set('company', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Role</label>
              <input className="input" placeholder="SDE-1, ML Engineer…" value={form.role} onChange={e => set('role', e.target.value)} />
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field-group">
              <label className="label">JD Link</label>
              <input className="input" type="url" placeholder="https://…" value={form.jdLink} onChange={e => set('jdLink', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Application Portal</label>
              <input className="input" type="url" placeholder="https://careers.…" value={form.portalLink} onChange={e => set('portalLink', e.target.value)} />
            </div>
          </div>

          {/* Dates + Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="field-group">
              <label className="label">Applied Date</label>
              <input type="date" className="input" value={form.appliedDate} onChange={e => set('appliedDate', e.target.value)} />
            </div>
            <div className="field-group">
              <label className="label">Deadline</label>
              <input type="date" className="input" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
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

          {/* Referral section */}
          <div className="glass-light rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display font-semibold text-white text-sm">Referral</p>
                <p className="text-gray-500 text-xs">Did you request a referral?</p>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-gray-400">{form.referral.requested ? 'Yes' : 'No'}</span>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer"
                    checked={form.referral.requested}
                    onChange={e => setRef('requested', e.target.checked)} />
                  <div className="w-9 h-5 bg-navy-800 rounded-full peer peer-checked:bg-accent transition-all" />
                  <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all peer-checked:translate-x-4" />
                </div>
              </label>
            </div>

            {form.referral.requested && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="field-group">
                    <label className="label">Platform Used</label>
                    <select className="input" value={form.referral.platform} onChange={e => setRef('platform', e.target.value)}>
                      <option value="">Select…</option>
                      {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="label">Referral Status</label>
                    <select className="input" value={form.referral.status} onChange={e => setRef('status', e.target.value)}>
                      {REFERRAL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="field-group">
                    <label className="label">Referral Person</label>
                    <input className="input" placeholder="John Doe" value={form.referral.person} onChange={e => setRef('person', e.target.value)} />
                  </div>
                  <div className="field-group">
                    <label className="label">Date Sent</label>
                    <input type="date" className="input" value={form.referral.dateSent} onChange={e => setRef('dateSent', e.target.value)} />
                  </div>
                </div>
                <div className="field-group">
                  <label className="label">LinkedIn Profile URL</label>
                  <input className="input" type="url" placeholder="https://linkedin.com/in/…"
                    value={form.referral.linkedinUrl} onChange={e => setRef('linkedinUrl', e.target.value)} />
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="field-group">
            <label className="label">Notes</label>
            <textarea className="input resize-none h-20 text-xs"
              placeholder="Cover letter highlights, JD keywords, prep notes…"
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Spinner /> : initial ? 'Save Changes' : 'Add Application'}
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
