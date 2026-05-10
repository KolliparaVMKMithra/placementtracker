import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { StatusBadge, CountdownBadge, daysUntil } from '../shared/StatusBadge'
import { formatDistanceToNow, format } from 'date-fns'

export default function Dashboard() {
  const { user, userProfile } = useAuthStore()
  const { campusApps, offCampusApps, activity } = useAppStore()
  const name = userProfile?.name || user?.displayName || 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const all = useMemo(() => [
    ...campusApps.map(a => ({ ...a, _type: 'campus' })),
    ...offCampusApps.map(a => ({ ...a, _type: 'offcampus' })),
  ], [campusApps, offCampusApps])

  const stats = useMemo(() => ({
    total: all.length,
    offers: all.filter(a => a.status === 'Offer').length,
    rejected: all.filter(a => a.status === 'Rejected').length,
    inProgress: all.filter(a => ['Shortlisted', 'OA', 'Interview'].includes(a.status)).length,
    awaiting: all.filter(a => a.status === 'Applied').length,
    campus: campusApps.length,
    offcampus: offCampusApps.length,
  }), [all])

  const upcoming = useMemo(() => {
    const now = new Date()
    return all
      .filter(a => a.driveDate || a.deadline || a.nextRoundDate)
      .map(a => ({
        ...a,
        date: a.driveDate || a.deadline || a.nextRoundDate,
        label: a.driveDate ? 'Drive' : a.deadline ? 'Deadline' : 'Next Round',
      }))
      .filter(a => {
        const d = daysUntil(a.date)
        return d !== null && d <= 14
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 8)
  }, [all])

  const pipeline = useMemo(() => {
    const stages = ['Applied', 'Shortlisted', 'OA', 'Interview', 'Offer', 'Rejected']
    return stages.map(s => ({ stage: s, count: all.filter(a => a.status === s).length }))
  }, [all])

  const STAT_CARDS = [
    { label: 'Total Applied', value: stats.total, color: 'from-accent/20 to-purple-500/10', dot: 'bg-accent', icon: '📋' },
    { label: 'Offers', value: stats.offers, color: 'from-emerald-500/20 to-teal-500/10', dot: 'bg-emerald-400', icon: '🎉' },
    { label: 'Rejected', value: stats.rejected, color: 'from-rose-500/20 to-pink-500/10', dot: 'bg-rose-400', icon: '❌' },
    { label: 'In Progress', value: stats.inProgress, color: 'from-yellow-500/20 to-orange-500/10', dot: 'bg-yellow-400', icon: '⚡' },
    { label: 'Awaiting', value: stats.awaiting, color: 'from-blue-500/20 to-cyan-500/10', dot: 'bg-blue-400', icon: '⏳' },
    { label: 'Campus Drives', value: stats.campus, color: 'from-violet-500/20 to-purple-500/10', dot: 'bg-violet-400', icon: '🏫' },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hero greeting */}
      <div className="relative overflow-hidden glass rounded-2xl p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-accent/10 to-transparent rounded-2xl" />
        <div className="relative z-10">
          <p className="text-gray-400 text-sm font-body mb-1">{greeting},</p>
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white mb-2">
            {name.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400 text-sm max-w-lg">
            {stats.total === 0
              ? "Start tracking your placements. Add your first campus drive or off-campus application."
              : `You have ${stats.inProgress} application${stats.inProgress !== 1 ? 's' : ''} in progress and ${stats.offers} offer${stats.offers !== 1 ? 's' : ''}. Keep pushing!`}
          </p>
          <div className="flex gap-3 mt-4">
            <Link to="/campus" className="btn-primary text-xs px-4 py-2">+ Campus Drive</Link>
            <Link to="/offcampus" className="btn-secondary text-xs px-4 py-2">+ Off-Campus</Link>
          </div>
        </div>
        {/* 3D floating graphic */}
        <div className="absolute top-4 right-6 opacity-20 animate-float hidden md:block">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <rect x="10" y="10" width="100" height="100" rx="20" stroke="#6c63ff" strokeWidth="2" fill="rgba(108,99,255,0.05)"/>
            <path d="M30 45h60M30 60h40M30 75h50" stroke="#6c63ff" strokeWidth="3" strokeLinecap="round"/>
            <circle cx="90" cy="75" r="20" fill="rgba(108,99,255,0.15)" stroke="#6c63ff" strokeWidth="2"/>
            <path d="M83 75l5 5 9-9" stroke="#6c63ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map(({ label, value, color, dot, icon }) => (
          <div key={label} className={`stat-card bg-gradient-to-br ${color} hover-lift`}>
            <div className="flex items-center justify-between">
              <span className="text-xl">{icon}</span>
              <div className={`w-2 h-2 rounded-full ${dot}`} />
            </div>
            <div>
              <p className="font-display font-bold text-2xl text-white">{value}</p>
              <p className="text-gray-500 text-xs font-body mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline */}
        <div className="card lg:col-span-1">
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-accent inline-block" />
            Pipeline Overview
          </h3>
          <div className="space-y-3">
            {pipeline.map(({ stage, count }) => {
              const max = Math.max(...pipeline.map(p => p.count), 1)
              const pct = (count / max) * 100
              const colors = {
                Applied: 'bg-gray-400', Shortlisted: 'bg-blue-400',
                OA: 'bg-purple-400', Interview: 'bg-yellow-400',
                Offer: 'bg-emerald-400', Rejected: 'bg-rose-400',
              }
              return (
                <div key={stage} className="flex items-center gap-3">
                  <span className="text-gray-400 text-xs w-20 font-display">{stage}</span>
                  <div className="flex-1 h-2 bg-navy-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${colors[stage]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-white text-xs font-mono w-4 text-right">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upcoming deadlines */}
        <div className="card lg:col-span-2">
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-yellow-400 inline-block" />
            Upcoming Deadlines
          </h3>
          {upcoming.length === 0 ? (
            <div className="py-8 text-center">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-gray-500 text-sm">No upcoming deadlines in the next 14 days</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcoming.map(item => {
                const days = daysUntil(item.date)
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-navy-800/40 hover:bg-navy-800/60 transition-all duration-150">
                    <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${days < 0 ? 'bg-rose-500' : days <= 1 ? 'bg-red-400' : days <= 3 ? 'bg-orange-400' : 'bg-yellow-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-display font-medium truncate">{item.company}</p>
                      <p className="text-gray-500 text-xs">{item.role} · {item.label}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusBadge status={item.status} />
                      <CountdownBadge date={item.date} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="card">
        <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-1.5 h-5 rounded-full bg-cyan-400 inline-block" />
          Recent Activity
        </h3>
        {activity.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-gray-500 text-sm">No activity yet. Start adding applications!</p>
          </div>
        ) : (
          <div className="space-y-0">
            {activity.slice(0, 10).map((item, i) => (
              <div key={item.id} className={`flex items-start gap-3 py-3 ${i < activity.slice(0,10).length - 1 ? 'border-b border-navy-800/50' : ''}`}>
                <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-1">
                  <div className={`w-2 h-2 rounded-full ${item.type === 'campus' ? 'bg-violet-400' : item.type === 'offcampus' ? 'bg-emerald-400' : item.type === 'note' ? 'bg-yellow-400' : 'bg-accent'}`} />
                  {i < 9 && <div className="w-px flex-1 h-full bg-navy-700/50" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-300 text-sm">{item.message}</p>
                  <p className="text-gray-600 text-xs mt-0.5">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
