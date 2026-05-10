import { useRef, useEffect } from 'react'
import { useAppStore } from '../../store/appStore'
import { formatDistanceToNow } from 'date-fns'

export default function NotificationPanel({ onClose }) {
  const { notifications, markNotifRead, clearNotifications } = useAppStore()
  const ref = useRef()

  useEffect(() => {
    const handle = e => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const typeColor = {
    info: 'text-blue-400 bg-blue-500/10',
    campus: 'text-purple-400 bg-purple-500/10',
    offcampus: 'text-emerald-400 bg-emerald-500/10',
    note: 'text-yellow-400 bg-yellow-500/10',
    deadline: 'text-rose-400 bg-rose-500/10',
  }

  return (
    <div ref={ref} className="absolute top-full right-0 mt-2 w-80 glass rounded-2xl shadow-card border border-navy-700/50 z-50 overflow-hidden animate-slide-up">
      <div className="flex items-center justify-between px-4 py-3 border-b border-navy-700/30">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-white text-sm">Notifications</span>
          {notifications.filter(n=>!n.read).length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-accent/20 text-accent-light text-xs font-mono">
              {notifications.filter(n=>!n.read).length}
            </span>
          )}
        </div>
        {notifications.length > 0 && (
          <button onClick={clearNotifications} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            Clear all
          </button>
        )}
      </div>

      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <div className="text-3xl mb-2">🔔</div>
            <p className="text-gray-500 text-sm">No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id}
              onClick={() => markNotifRead(n.id)}
              className={`px-4 py-3 border-b border-navy-800/50 cursor-pointer hover:bg-white/3 transition-all duration-150 ${!n.read ? 'bg-accent/5' : ''}`}>
              <div className="flex items-start gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-md font-mono flex-shrink-0 mt-0.5 ${typeColor[n.type] || typeColor.info}`}>
                  {n.type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-200 leading-snug">{n.message}</p>
                  <p className="text-gray-600 text-xs mt-0.5">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1.5" />}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
