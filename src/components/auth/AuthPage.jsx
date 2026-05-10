import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'

export default function AuthPage() {
  const [mode, setMode] = useState('login') // login | register | verify
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const otpRefs = useRef([])
  const navigate = useNavigate()
  const { login, register, verifyOTP, resendOTP, pendingVerification, cancelVerification } = useAuthStore()

  useEffect(() => {
    if (pendingVerification) setMode('verify')
  }, [pendingVerification])

  useEffect(() => {
    let timer
    if (countdown > 0) timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const handleField = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Fill all fields')
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      toast.error(err.message.includes('user-not-found') || err.message.includes('wrong-password') || err.message.includes('invalid-credential')
        ? 'Invalid email or password' : err.message)
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.confirm) return toast.error('Fill all fields')
    if (form.password !== form.confirm) return toast.error('Passwords do not match')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await register(form.email, form.password, form.name)
      toast.success('OTP sent to your email!')
      setCountdown(60)
    } catch (err) {
      toast.error(err.message)
    } finally { setLoading(false) }
  }

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[idx] = val
    setOtp(next)
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus()
  }

  const handleOtpKey = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) otpRefs.current[idx - 1]?.focus()
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = Array(6).fill('')
    text.split('').forEach((c, i) => { next[i] = c })
    setOtp(next)
    otpRefs.current[Math.min(text.length, 5)]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length !== 6) return toast.error('Enter the complete 6-digit code')
    setLoading(true)
    try {
      await verifyOTP(pendingVerification.email, code)
      toast.success('Account created! Welcome 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.message)
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } finally { setLoading(false) }
  }

  const handleResend = async () => {
    if (countdown > 0) return
    setLoading(true)
    try {
      await resendOTP(pendingVerification.email)
      toast.success('New OTP sent!')
      setCountdown(60)
      setOtp(['', '', '', '', '', ''])
    } catch (err) { toast.error(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* 3D floating shapes */}
      <div className="fixed top-20 left-10 w-24 h-24 opacity-10 animate-float" style={{animationDelay:'0s'}}>
        <div className="w-full h-full border-2 border-accent/50 rounded-2xl rotate-12" />
      </div>
      <div className="fixed bottom-32 right-16 w-16 h-16 opacity-10 animate-float-delayed">
        <div className="w-full h-full border-2 border-purple-400/50 rounded-full" />
      </div>
      <div className="fixed top-1/2 left-8 w-8 h-8 opacity-15 animate-float-slow">
        <div className="w-full h-full bg-accent/30 rotate-45" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 border border-accent/30 mb-4 shadow-glow animate-pulse-glow">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M6 8h20M6 16h14M6 24h10" stroke="#6c63ff" strokeWidth="2.5" strokeLinecap="round"/>
              <circle cx="26" cy="22" r="5" fill="#6c63ff" fillOpacity="0.25" stroke="#6c63ff" strokeWidth="1.5"/>
              <path d="M24 22l1.5 1.5L28 20" stroke="#6c63ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="font-display font-bold text-2xl text-white tracking-tight">PlacementTrackr</h1>
          <p className="text-gray-500 text-sm mt-1 font-body">Your campus placement command center</p>
        </div>

        <div className="glass rounded-2xl p-8 shadow-card animate-slide-up">
          {mode === 'login' && (
            <>
              <div className="mb-6">
                <h2 className="font-display font-bold text-xl text-white">Welcome back</h2>
                <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="field-group">
                  <label className="label">Email</label>
                  <input name="email" type="email" placeholder="you@college.edu" className="input"
                    value={form.email} onChange={handleField} autoComplete="email" />
                </div>
                <div className="field-group">
                  <label className="label">Password</label>
                  <div className="relative">
                    <input name="password" type={showPass ? 'text' : 'password'}
                      placeholder="••••••••" className="input pr-10"
                      value={form.password} onChange={handleField} autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
                  {loading ? <Spinner /> : 'Sign In'}
                </button>
              </form>
              <p className="text-center text-gray-500 text-sm mt-6">
                No account?{' '}
                <button onClick={() => setMode('register')} className="text-accent-light hover:text-white transition-colors">
                  Create one
                </button>
              </p>
            </>
          )}

          {mode === 'register' && (
            <>
              <div className="mb-6">
                <h2 className="font-display font-bold text-xl text-white">Create account</h2>
                <p className="text-gray-500 text-sm mt-1">We'll send an OTP to verify your email</p>
              </div>
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="field-group">
                  <label className="label">Full Name</label>
                  <input name="name" type="text" placeholder="Mithra Kollipara" className="input"
                    value={form.name} onChange={handleField} />
                </div>
                <div className="field-group">
                  <label className="label">Email</label>
                  <input name="email" type="email" placeholder="you@college.edu" className="input"
                    value={form.email} onChange={handleField} />
                </div>
                <div className="field-group">
                  <label className="label">Password</label>
                  <div className="relative">
                    <input name="password" type={showPass ? 'text' : 'password'}
                      placeholder="Min. 6 characters" className="input pr-10"
                      value={form.password} onChange={handleField} />
                    <button type="button" onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="field-group">
                  <label className="label">Confirm Password</label>
                  <input name="confirm" type="password" placeholder="Re-enter password" className="input"
                    value={form.confirm} onChange={handleField} />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
                  {loading ? <Spinner /> : 'Send OTP'}
                </button>
              </form>
              <p className="text-center text-gray-500 text-sm mt-6">
                Already have an account?{' '}
                <button onClick={() => setMode('login')} className="text-accent-light hover:text-white transition-colors">
                  Sign in
                </button>
              </p>
            </>
          )}

          {mode === 'verify' && (
            <>
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                    <path d="M3 8l9 6 9-6M3 8v10a1 1 0 001 1h16a1 1 0 001-1V8M3 8l9-4 9 4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h2 className="font-display font-bold text-xl text-white">Check your inbox</h2>
                <p className="text-gray-500 text-sm mt-1">
                  We sent a 6-digit OTP to <span className="text-accent-light">{pendingVerification?.email}</span>
                </p>
              </div>
              <form onSubmit={handleVerify} className="space-y-6">
                <div>
                  <label className="label mb-3 block">Enter OTP</label>
                  <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={el => otpRefs.current[i] = el}
                        type="text" inputMode="numeric" maxLength={1}
                        value={digit}
                        onChange={e => handleOtpChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKey(i, e)}
                        className="w-12 h-14 text-center text-xl font-mono font-bold
                          bg-navy-800/80 border border-navy-600/50 rounded-xl text-white
                          focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20
                          transition-all duration-200"
                      />
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? <Spinner /> : 'Verify & Create Account'}
                </button>
              </form>
              <div className="flex items-center justify-between mt-4">
                <button onClick={handleResend} disabled={countdown > 0 || loading}
                  className={`text-sm transition-colors ${countdown > 0 ? 'text-gray-600 cursor-not-allowed' : 'text-accent-light hover:text-white'}`}>
                  Resend OTP {countdown > 0 ? `(${countdown}s)` : ''}
                </button>
                <button onClick={() => { cancelVerification(); setMode('register') }}
                  className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                  ← Go back
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Built for placement warriors 🚀
        </p>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
      <path d="M12 2a10 10 0 019.8 7.9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  )
}

function Eye({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

function EyeOff({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}
