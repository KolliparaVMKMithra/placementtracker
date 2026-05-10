import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import NotificationPanel from './NotificationPanel'

const NAV = [
  { path: '/', label: 'Dashboard', icon: GridIcon },
  { path: '/campus', label: 'Campus', icon: BuildingIcon },
  { path: '/offcampus', label: 'Off-Campus', icon: GlobeIcon },
  { path: '/notes', label: 'Notes Vault', icon: BookIcon },
  { path: '/profile', label: 'Profile', icon: UserIcon },
]

export default function AppShell() {
  const { user, userProfile, logout } = useAuthStore()
  const { subscribeAll, notifications } = useAppStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!user) return
    const unsub = subscribeAll(user.uid)
    return unsub
  }, [user?.uid])

  const unreadCount = notifications.filter(n => !n.read).length

  const handleLogout = async () => {
    await logout()
    navigate('/auth')
  }

  const avatarLetter = (userProfile?.name || user?.displayName || user?.email || 'U')[0].toUpperCase()

  return (
    <div className="min-h-screen flex relative">
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 flex flex-col glass border-r border-navy-700/30
        transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-navy-700/30">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-all duration-300">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                <path d="M6 8h20M6 16h14M6 24h10" stroke="#6c63ff" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="26" cy="22" r="5" fill="#6c63ff" fillOpacity="0.25" stroke="#6c63ff" strokeWidth="1.5"/>
                <path d="M24 22l1.5 1.5L28 20" stroke="#6c63ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <p className="font-display font-bold text-white text-sm">PlacementTrackr</p>
              <p className="text-gray-600 text-xs">v1.0</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path
            return (
              <Link key={path} to={path}
                onClick={() => setSidebarOpen(false)}
                className={`nav-item ${active ? 'active' : ''}`}>
                <Icon size={18} />
                <span>{label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />}
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-navy-700/30">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent/5 transition-colors cursor-pointer"
            onClick={() => { navigate('/profile'); setSidebarOpen(false) }}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center flex-shrink-0">
              <span className="font-display font-bold text-white text-sm">{avatarLetter}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-display font-medium truncate">
                {userProfile?.name || user?.displayName || 'User'}
              </p>
              <p className="text-gray-500 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full mt-2 flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-gray-500
              hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200 font-display">
            <LogOutIcon size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Topbar */}
        <header className="sticky top-0 z-20 glass border-b border-navy-700/30 px-4 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <MenuIcon size={20} />
          </button>

          <div className="flex-1">
            <h2 className="font-display font-semibold text-white text-sm">
              {NAV.find(n => n.path === location.pathname)?.label || 'PlacementTrackr'}
            </h2>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => setNotifOpen(o => !o)}
              className="relative p-2 rounded-xl text-gray-400 hover:text-white hover:bg-accent/10 transition-all duration-200">
              <BellIcon size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center notif-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
          </div>

          {/* Avatar */}
          <Link to="/profile">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center cursor-pointer hover:shadow-glow-sm transition-all duration-200">
              <span className="font-display font-bold text-white text-sm">{avatarLetter}</span>
            </div>
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function GridIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
}
function BuildingIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21V8l9-5 9 5v13"/><path d="M9 21V12h6v9"/><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01"/></svg>
}
function GlobeIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/></svg>
}
function BookIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
}
function UserIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function BellIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
}
function MenuIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
}
function LogOutIcon({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
}
