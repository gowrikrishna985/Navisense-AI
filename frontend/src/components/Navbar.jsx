import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Navigation, LayoutDashboard, Route, BarChart3, Info, Menu, X, Zap, ShieldCheck
} from 'lucide-react'
import { NotificationBell, NotificationPanel } from './Notifications'
import { useNotifications } from '../context/NotificationContext'

const navLinks = [
  { path: '/', label: 'Home', icon: Navigation },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/optimize', label: 'Route Optimizer', icon: Route },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/admin', label: 'Admin', icon: ShieldCheck },
  { path: '/about', label: 'About', icon: Info },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const location = useLocation()
  const { loadNotifications } = useNotifications()

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode)
    document.body.classList.toggle('light', !darkMode)
  }, [darkMode])

  // Poll notifications every 5s
  useEffect(() => {
    loadNotifications()
    const interval = setInterval(loadNotifications, 5000)
    return () => clearInterval(interval)
  }, [loadNotifications])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-neon-green to-neon-blue rounded-lg opacity-20 group-hover:opacity-40 transition-opacity" />
              <Zap className="w-5 h-5 text-neon-green relative z-10" />
            </div>
            <div>
              <span className="text-lg font-bold gradient-text">Navisense</span>
              <span className="text-lg font-light text-white/80 ml-1">AI</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-neon-green/10 text-neon-green'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </div>

          {/* Notifications + Live indicator */}
          <div className="hidden md:flex items-center gap-3 relative">
            <NotificationBell onClick={() => setNotifOpen(!notifOpen)} />
            <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
            <div className="w-px h-5 bg-white/10" />
            <div className="flex items-center gap-2">
              <div className="pulse-dot bg-neon-green" />
              <span className="text-xs text-neon-green font-mono">LIVE</span>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-white/60 hover:text-white"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden glass border-t border-white/5 animate-slide-up">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-neon-green/10 text-neon-green'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </nav>
  )
}
