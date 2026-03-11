import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Bell, Search, Menu, X, Upload, LogOut, Settings, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'

/**
 * Navbar — top bar for mobile and secondary navigation
 */
const Navbar = ({ onMenuToggle, menuOpen }) => {
  const { user, logout } = useAuth()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)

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
    <header className="fixed top-0 left-0 right-0 lg:left-64 h-16 bg-background/80 backdrop-blur-md border-b border-border z-30 flex items-center px-4 lg:px-6 gap-4">
      {/* Mobile menu toggle */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-muted transition-colors"
      >
        {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Logo (mobile) */}
      <Link to="/dashboard" className="lg:hidden flex items-center gap-2">
        <Shield className="w-5 h-5 text-white" />
        <span className="font-bold text-sm text-white">CloudVault</span>
      </Link>

      {/* Spacer */}
      <div className="flex-1" />

      {/* CTA — Upload */}
      {/* <Link to="/upload">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="btn-primary text-sm px-3 py-2 hidden sm:flex"
        >
          <Upload className="w-4 h-4" />
          Upload
        </motion.button>
      </Link> */}

      {/* User Dropdown */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen((o) => !o)}
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-sm font-bold text-black hover:shadow-accent transition-shadow"
        >
          {user?.name?.[0]?.toUpperCase()}
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-12 w-56 bg-card border border-border rounded-xl shadow-card overflow-hidden"
            >
              <div className="p-3 border-b border-border">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-muted">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { navigate('/settings'); setDropdownOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Account Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Navbar
