import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Files, Upload, FolderOpen, Settings,
  Shield, ChevronRight, LogOut, HardDrive, Star
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'
import { formatBytes, storagePercentage, storageColor } from '../utils/helpers'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/files', icon: Files, label: 'My Files' },
  { path: '/upload', icon: Upload, label: 'Upload' },
  { path: '/folders', icon: FolderOpen, label: 'Folders' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

/**
 * Sidebar — desktop navigation with storage usage indicator
 */
const Sidebar = ({ isOpen = false, onClose }) => {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const confirm = useConfirm()
  const navigate = useNavigate()

  const usedPct = storagePercentage(user?.storageUsed || 0, user?.storageLimit || 1073741824)
  const barColor = storageColor(usedPct)

  const handleLogout = async () => {
    const isConfirmed = await confirm({
      title: 'Sign Out',
      message: 'Are you sure you want to log out of your CloudVault account? You will need to sign in again to access your files.',
      confirmText: 'Sign Out',
      variant: 'danger'
    })

    if (isConfirmed) {
      logout()
      navigate('/')
    }
  }

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3" onClick={onClose}>
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">CloudVault</p>
              <div className="flex items-center gap-1.5">
                <p className="text-xs text-muted">Safe</p>
                {user?.storageLimit > 1073741824 && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded bg-yellow-500 font-bold uppercase tracking-wider ${(user?.storageLimit || 0) > 10737418240 ? 'bg-yellow-500 text-white' : 'bg-accent/20 text-accent'
                    }`}>
                    {(user?.storageLimit || 0) > 10737418240 ? 'Business' : 'Pro'}
                  </span>
                )}
              </div>
            </div>
          </Link>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = pathname === path || pathname.startsWith(path + '/')
            return (
              <Link key={path} to={path} onClick={onClose}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active
                    ? 'bg-white text-black'
                    : 'text-muted hover:text-black hover:bg-accent/5'
                    }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                  {active && <ChevronRight className="w-3 h-3 ml-auto opacity-60" />}
                </motion.div>
              </Link>
            )
          })}

          {user?.storageLimit < 53687091200 && (
            <Link to="/pricing" onClick={onClose}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold mt-4 bg-yellow-500 text-white border border-accent/20 hover:bg-accent/20 transition-all`}
              >
                <Star className="w-4 h-4 shrink-0 fill-accent" />
                Upgrade Storage
              </motion.div>
            </Link>
          )}
        </nav>

        {/* Storage Usage */}
        <div className="p-4 border-t border-border">
          <div className="bg-background rounded-xl p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <HardDrive className="w-3.5 h-3.5 text-muted" />
              <span className="text-xs text-muted">Storage</span>
              <span className="text-xs text-green-300 ml-auto font-medium">{usedPct}%</span>
            </div>
            {/* Progress bar */}
            <div className="h-1.5 bg-border rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usedPct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ backgroundColor: barColor }}
              />
            </div>
            <p className="text-xs text-muted mt-1.5">
              {formatBytes(user?.storageUsed || 0)} of {formatBytes(user?.storageLimit || 1073741824)}
            </p>
          </div>

          {/* User info + Logout */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-muted truncate">{user?.email}</p>
            </div>
            <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-accent/5 text-muted hover:text-danger transition-colors" title="Logout">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
