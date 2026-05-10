import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import toast from 'react-hot-toast'

const LOCATIONS = ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Remote', 'Any']

export default function ProfilePage() {
  const { user, userProfile, updateProfile } = useAuthStore()
  const { campusApps, offCampusApps } = useAppStore()
  const [form, setForm] = useState({
    name: '', college: '', branch: '', graduationYear: '',
    cgpa: '', phone: '', linkedin: '', github: '', portfolio: '',
    bio: '', targetRoles: [], preferredLocations: [],
  })
  const [roleInput, setRoleInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('profile')

  useEffect(() => {
    if (userProfile) {
      setForm(f => ({ ...f, ...userProfile }))
    }
  }, [userProfile])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addRole = () => {
    const r = roleInput.trim()
    if (!r || form.targetRoles.includes(r)) return
    set('targetRoles', [...form.targetRoles, r])
    setRoleInput('')
  }

  const removeRole = (r) => set('targetRoles', form.targetRoles.filter(x => x !== r))

  const toggleLocation = (loc) => {
    const locs = form.preferredLocations || []
    if (locs.includes(loc)) set('preferredLocations', locs.filter(l => l !== loc))
    else set('preferredLocations', [...locs, loc])
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateProfile(form)
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.message) }
    finally { setLoading(false) }
  }

  const all = [...campusApps, ...offCampusApps]
  const stats = {
    total: all.length,
    offers: all.filter(a => a.status === 'Offer').length,
    rejected: all.filter(a => a.status === 'Rejected').length,
    inProgress: all.filter(a => ['Shortlisted', 'OA', 'Interview'].includes(a.status)).length,
    campus: campusApps.length,
    offcampus: offCampusApps.length,
  }

  const avatarLetter = (form.name || user?.email || 'U')[0].toUpperCase()
  const successRate = stats.total > 0 ? Math.round((stats.offers / stats.total) * 100) : 0

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero */}
      <div className="card relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-purple-500/5 to-transparent" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-accent via-purple-500 to-pink-500 flex items-center justify-center shadow-glow">
              <span className="font-display font-bold text-white text-4xl">{avatarLetter}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-navy-900 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>

          <div className="flex-1">
            <h1 className="font-display font-bold text-2xl text-white">
              {form.name || 'Your Name'}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {form.college || 'College'} {form.branch ? `· ${form.branch}` : ''} {form.graduationYear ? `· ${form.graduationYear}` : ''}
            </p>
            {form.bio && <p className="text-gray-500 text-sm mt-2 max-w-lg">{form.bio}</p>}
            <div className="flex flex-wrap gap-3 mt-3">
              {form.linkedin && (
                <a href={form.linkedin} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                  <LinkedinIcon size={14} /> LinkedIn
                </a>
              )}
              {form.github && (
                <a href={form.github} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
                  <GithubIcon size={14} /> GitHub
                </a>
              )}
              {form.portfolio && (
                <a href={form.portfolio} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-accent-light hover:text-white transition-colors">
                  <LinkIcon size={14} /> Portfolio
                </a>
              )}
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: 'Applied', val: stats.total, color: 'text-white' },
              { label: 'Offers', val: stats.offers, color: 'text-emerald-400' },
              { label: 'Success', val: `${successRate}%`, color: 'text-accent-light' },
            ].map(({ label, val, color }) => (
              <div key={label} className="text-center">
                <p className={`font-display font-bold text-xl ${color}`}>{val}</p>
                <p className="text-gray-500 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass rounded-xl p-1 w-fit">
        {[
          { id: 'profile', label: '👤 Profile' },
          { id: 'stats', label: '📊 Stats' },
          { id: 'account', label: '⚙️ Account' },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-display font-medium transition-all duration-200
              ${tab === id ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Basic info */}
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-white flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-accent inline-block" />
              Basic Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="field-group">
                <label className="label">Full Name</label>
                <input className="input" placeholder="Mithra Kollipara" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="label">Email</label>
                <input className="input" value={user?.email || ''} disabled
                  style={{ opacity: 0.5, cursor: 'not-allowed' }} />
              </div>
              <div className="field-group">
                <label className="label">Phone</label>
                <input className="input" placeholder="+91 9999999999" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="label">CGPA</label>
                <input className="input" placeholder="8.5" value={form.cgpa} onChange={e => set('cgpa', e.target.value)} />
              </div>
            </div>
            <div className="field-group">
              <label className="label">Bio</label>
              <textarea className="input resize-none h-20 text-sm"
                placeholder="Final year CSE student passionate about distributed systems and ML…"
                value={form.bio} onChange={e => set('bio', e.target.value)} />
            </div>
          </div>

          {/* Academic */}
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-white flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-purple-400 inline-block" />
              Academic Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="field-group sm:col-span-2">
                <label className="label">College</label>
                <input className="input" placeholder="Amrita Vishwa Vidyapeetham" value={form.college} onChange={e => set('college', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="label">Graduation Year</label>
                <input className="input" placeholder="2025" value={form.graduationYear} onChange={e => set('graduationYear', e.target.value)} />
              </div>
              <div className="field-group sm:col-span-3">
                <label className="label">Branch / Specialization</label>
                <input className="input" placeholder="B.Tech Computer Science and Engineering · Minor: Advanced Computing" value={form.branch} onChange={e => set('branch', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-white flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-blue-400 inline-block" />
              Links & Profiles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="field-group">
                <label className="label">LinkedIn</label>
                <input className="input" type="url" placeholder="https://linkedin.com/in/…" value={form.linkedin} onChange={e => set('linkedin', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="label">GitHub</label>
                <input className="input" type="url" placeholder="https://github.com/…" value={form.github} onChange={e => set('github', e.target.value)} />
              </div>
              <div className="field-group">
                <label className="label">Portfolio</label>
                <input className="input" type="url" placeholder="https://yoursite.dev" value={form.portfolio} onChange={e => set('portfolio', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-white flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-emerald-400 inline-block" />
              Job Preferences
            </h2>
            <div className="field-group">
              <label className="label">Target Roles</label>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder="SDE-1, ML Engineer, Data Engineer…"
                  value={roleInput} onChange={e => setRoleInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRole() } }} />
                <button type="button" onClick={addRole} className="btn-secondary px-4">Add</button>
              </div>
              {form.targetRoles?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.targetRoles.map(r => (
                    <span key={r} className="tag flex items-center gap-1.5">
                      {r}
                      <button type="button" onClick={() => removeRole(r)} className="text-accent/60 hover:text-rose-400">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="field-group">
              <label className="label">Preferred Locations</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {LOCATIONS.map(loc => (
                  <button key={loc} type="button" onClick={() => toggleLocation(loc)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all duration-200
                      ${(form.preferredLocations || []).includes(loc)
                        ? 'bg-accent text-white shadow-glow-sm'
                        : 'glass text-gray-400 hover:text-white'}`}>
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={loading} className="btn-primary px-8 flex items-center gap-2">
              {loading ? <Spinner /> : '💾 Save Profile'}
            </button>
          </div>
        </form>
      )}

      {tab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Applied', val: stats.total, icon: '📋', color: 'from-accent/20 to-purple-500/10' },
              { label: 'Campus Drives', val: stats.campus, icon: '🏫', color: 'from-violet-500/20 to-purple-500/10' },
              { label: 'Off-Campus', val: stats.offcampus, icon: '🌐', color: 'from-blue-500/20 to-cyan-500/10' },
              { label: 'Offers Received', val: stats.offers, icon: '🎉', color: 'from-emerald-500/20 to-teal-500/10' },
              { label: 'Rejected', val: stats.rejected, icon: '❌', color: 'from-rose-500/20 to-pink-500/10' },
              { label: 'In Progress', val: stats.inProgress, icon: '⚡', color: 'from-yellow-500/20 to-orange-500/10' },
            ].map(({ label, val, icon, color }) => (
              <div key={label} className={`stat-card bg-gradient-to-br ${color}`}>
                <span className="text-2xl">{icon}</span>
                <div>
                  <p className="font-display font-bold text-3xl text-white">{val}</p>
                  <p className="text-gray-500 text-sm">{label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 className="font-display font-semibold text-white mb-4">Success Metrics</h3>
            <div className="space-y-4">
              {[
                { label: 'Offer Rate', val: successRate, color: 'bg-emerald-400', suffix: '%' },
                { label: 'Interview Conversion', val: stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0, color: 'bg-yellow-400', suffix: '%' },
                { label: 'Rejection Rate', val: stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0, color: 'bg-rose-400', suffix: '%' },
              ].map(({ label, val, color, suffix }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-400 font-display">{label}</span>
                    <span className="text-white font-mono">{val}{suffix}</span>
                  </div>
                  <div className="h-2 bg-navy-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-1000 ${color}`}
                      style={{ width: `${val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="card space-y-4">
          <h2 className="font-display font-semibold text-white">Account Information</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-800/40">
              <div>
                <p className="text-gray-400 text-xs font-display uppercase tracking-wider">Email</p>
                <p className="text-white text-sm mt-0.5">{user?.email}</p>
              </div>
              <span className="badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Verified</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-800/40">
              <div>
                <p className="text-gray-400 text-xs font-display uppercase tracking-wider">User ID</p>
                <p className="text-gray-500 text-xs mt-0.5 font-mono">{user?.uid}</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-800/40">
              <div>
                <p className="text-gray-400 text-xs font-display uppercase tracking-wider">Member Since</p>
                <p className="text-white text-sm mt-0.5">
                  {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
                </p>
              </div>
            </div>
          </div>
          <div className="pt-2 border-t border-navy-700/30">
            <p className="text-gray-600 text-xs">
              Your data is securely stored in Firebase Firestore. Only you can access it.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function Spinner() {
  return <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" /><path d="M12 2a10 10 0 019.8 7.9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
}
function LinkedinIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></svg>
}
function GithubIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
function LinkIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" /></svg>
}
