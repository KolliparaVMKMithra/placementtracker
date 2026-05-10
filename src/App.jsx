import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import AuthPage from './components/auth/AuthPage'
import AppShell from './components/shared/AppShell'
import Dashboard from './components/dashboard/Dashboard'
import CampusTab from './components/campus/CampusTab'
import OffCampusTab from './components/offcampus/OffCampusTab'
import NotesVault from './components/notes/NotesVault'
import ProfilePage from './components/shared/ProfilePage'

function PrivateRoute({ children }) {
  const { user, loading } = useAuthStore()
  if (loading) return <FullLoader />
  return user ? children : <Navigate to="/auth" replace />
}

function FullLoader() {
  return (
    <div className="fixed inset-0 bg-navy-950 flex flex-col items-center justify-center gap-6">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center animate-pulse-glow">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M6 8h20M6 16h14M6 24h10" stroke="#6c63ff" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="26" cy="22" r="6" fill="#6c63ff" fillOpacity="0.3" stroke="#6c63ff" strokeWidth="1.5"/>
            <path d="M24 22l1.5 1.5L28 20" stroke="#6c63ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="absolute inset-0 rounded-2xl border border-accent/20 animate-ping" />
      </div>
      <div className="text-center">
        <p className="font-display font-bold text-white text-lg tracking-tight">PlacementTrackr</p>
        <p className="text-gray-500 text-sm mt-1 font-body">Loading your workspace…</p>
      </div>
    </div>
  )
}

export default function App() {
  const init = useAuthStore(s => s.init)

  useEffect(() => { init() }, [])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(13,21,64,0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(108,99,255,0.25)',
            backdropFilter: 'blur(20px)',
            borderRadius: '12px',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<PrivateRoute><AppShell /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="campus" element={<CampusTab />} />
          <Route path="offcampus" element={<OffCampusTab />} />
          <Route path="notes" element={<NotesVault />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
