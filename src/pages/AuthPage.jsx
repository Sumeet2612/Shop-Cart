import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const initialForm = {
  name: '',
  email: '',
  password: ''
}

const AuthPage = () => {
  const navigate = useNavigate()
  const { user, login, signup, logout, isAuthenticated } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated && user) {
      setForm(initialForm)
      setError('')
    }
  }, [isAuthenticated, user])

  const heading = useMemo(() => mode === 'login' ? 'Welcome back' : 'Create account', [mode])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (mode === 'login') {
        login({ email: form.email, password: form.password })
      } else {
        signup({ name: form.name, email: form.email, password: form.password })
      }

      navigate('/')
    } catch (authError) {
      setError(authError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAuthenticated && user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm text-center space-y-4">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
            <UserRound className="h-8 w-8" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Account Profile</p>
            <h1 className="mt-1 text-2xl font-extrabold text-[var(--navy)] tracking-tight">Hello, {user.name}</h1>
            <p className="mt-1 text-sm text-slate-500 font-medium">{user.email}</p>
          </div>

          <div className="pt-4 space-y-3">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-amber-600 uppercase tracking-wider shadow-sm"
            >
              Continue Shopping
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 uppercase tracking-wider"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">PriceCraft Account</p>
            <h1 className="mt-1 text-2xl font-extrabold text-[var(--navy)] tracking-tight">{heading}</h1>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
            <LockKeyhole className="h-6 w-6" />
          </div>
        </div>

        {/* Tab switcher */}
        <div className="mb-6 inline-flex w-full rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition uppercase tracking-wider ${mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition uppercase tracking-wider ${mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' ? (
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <span className="mb-1.5 block">Full name</span>
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition">
                <UserRound className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Your full name"
                  className="w-full border-0 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 font-normal normal-case"
                  required
                />
              </div>
            </label>
          ) : null}

          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <span className="mb-1.5 block">Email address</span>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="you@example.com"
                className="w-full border-0 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 font-normal normal-case"
                required
              />
            </div>
          </label>

          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <span className="mb-1.5 block">Password</span>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition">
              <LockKeyhole className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="••••••••"
                className="w-full border-0 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 font-normal normal-case"
                required
              />
            </div>
          </label>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-70 uppercase tracking-wider shadow-sm"
          >
            {isSubmitting ? 'Processing...' : mode === 'login' ? 'Login to continue' : 'Create account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-medium text-slate-500">
          Just looking around?{' '}
          <Link to="/" className="font-bold text-amber-600 transition hover:text-amber-700">
            Back to store catalog
          </Link>
        </p>
      </div>
    </div>
  )
}

export default AuthPage
