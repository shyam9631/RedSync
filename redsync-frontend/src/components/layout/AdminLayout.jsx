import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full bg-surface-container-lowest/95 backdrop-blur-md border-b border-surface-container-highest">
        <div className="h-20 max-w-[1280px] mx-auto px-margin flex items-center justify-between gap-space-md">
          <Link to="/admin" className="flex items-center gap-space-sm group">
            <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary shadow-sm">
              <span className="material-symbols-outlined text-[24px]">water_drop</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight leading-none">
                RedSync
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium tracking-wider uppercase mt-1">
                Admin
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-space-md">
            <span className="hidden sm:inline font-label-md text-label-md text-on-surface-variant">
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-error transition-colors px-2 py-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-margin py-space-lg">
        <Outlet />
      </main>
    </div>
  )
}