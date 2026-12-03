import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api, { errorMessage } from '../../lib/api'
import { Field, ErrorText, inputClass } from '../../components/forms/FormBits'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your admin email and password.')
      return
    }
    try {
      setBusy(true)
      setError('')
      const { data } = await api.post('/admin/login', { email: email.trim(), password })
      login({ token: data.access_token, user: data.user })
      navigate('/admin')
    } catch (err) {
      setError(errorMessage(err, 'Login failed. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto px-4 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 mb-6 text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Back to RedSync
      </Link>

      <form
        onSubmit={submit}
        className="bg-surface-container-lowest rounded-xl shadow-md p-6 sm:p-8 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant">
            <span className="material-symbols-outlined text-[14px]">admin_panel_settings</span>
            <span className="font-label-sm text-label-sm tracking-wider uppercase">Admin only</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface tracking-tight">
            Admin Login
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Review and approve hospital applications.
          </p>
        </div>

        <Field label="Email" htmlFor="admin-email">
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass(false)}
          />
        </Field>
        <Field label="Password" htmlFor="admin-password">
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass(false)}
          />
        </Field>

        <ErrorText>{error}</ErrorText>

        <button
          type="submit"
          disabled={busy}
          className="w-full h-12 disabled:opacity-60 disabled:cursor-not-allowed bg-primary hover:bg-surface-tint text-on-primary font-headline-sm text-body-lg rounded-full flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] cursor-pointer"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}