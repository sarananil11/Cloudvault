import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Lock, Shield, Trash2, CheckCircle, Zap } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StorageUsage from '../components/StorageUsage'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'
import api from '../utils/api'
import { toast } from 'sonner'
import { formatDate } from '../utils/helpers'

/**
 * SettingsPage — account profile, password change, and storage info
 */
const SettingsPage = () => {
  const { user, updateProfile, setUser } = useAuth()
  const confirm = useConfirm()
  const [name, setName] = useState(user?.name || '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })
  const [savingPassword, setSavingPassword] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters')
      return
    }

    const isConfirmed = await confirm({
      title: 'Update Name',
      message: 'Are you sure you want to update your profile name? This change will be reflected across your entire account.',
      confirmText: 'Update Name',
    })

    if (!isConfirmed) return

    setSavingProfile(true)
    try {
      await updateProfile(name.trim())
    } catch {
      toast.error('Failed to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error('All fields are required.')
      return
    }
    if (passwords.new.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    if (passwords.new !== passwords.confirm) {
      toast.error('Passwords do not match.')
      return
    }
    setSavingPassword(true)
    try {
      await api.put('/auth/password', { currentPassword: passwords.current, newPassword: passwords.new })
      toast.success('Password changed successfully.')
      setPasswords({ current: '', new: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <Navbar onMenuToggle={() => setMenuOpen((o) => !o)} menuOpen={menuOpen} />

      <main className="lg:ml-64 pt-16 p-6 max-w-3xl">
        <div className="mb-6">
          <h1 className="text-xl font-extrabold text-white">Account Settings</h1>
          <p className="text-xs text-muted mt-0.5">Manage your profile and security</p>
        </div>

        <div className="space-y-6">
          {/* Profile */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
              <div className="w-9 h-9 bg-black/5 rounded-xl flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold text-white">Profile</h2>
            </div>

            {/* Avatar */}
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center text-2xl font-bold text-white shadow-black">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-muted">{user?.email}</p>
                <p className="text-xs text-muted">Member since {formatDate(user?.createdAt)}</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    className="input pl-10 text-white"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
              </div>

              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    className="input pl-10 opacity-60 text-red-700 cursor-not-allowed "
                    value={user?.email || 'email'}

                  />
                </div>
                <p className="text-xs text-muted mt-1">Email cannot be changed.</p>
              </div>

              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"

                  className="btn-primary text-sm"
                >
                  {savingProfile ? 'Saving…' : 'Save Changes'}
                </motion.button>
              </div>
            </form>
          </motion.div>

          {/* Password */}
          {/* <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          > */}
          {/* <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
              <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
                <Lock className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold text-white">Change Password</h2>
            </div> */}

          {/* <form onSubmit={handleChangePassword} className="space-y-4"> */}
          {/* {[
                { key: 'current', label: 'Current Password', placeholder: 'Your current password' },
                { key: 'new', label: 'New Password', placeholder: 'Min. 6 characters' },
                { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input
                      type="password"
                      className="input pl-10"
                      placeholder={placeholder}
                      value={passwords[key]}
                      onChange={(e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))}
                    />
                  </div>
                </div>
              ))} */}

          {/* <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={savingPassword}
                  className="btn-primary text-sm"
                >
                  {savingPassword ? 'Saving…' : 'Change Password'}
                </motion.button>
              </div> */}
          {/* </form> */}
          {/* </motion.div> */}

          {/* Subscription */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
              <div className="w-9 h-9 bg-black/5 rounded-xl flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold text-white">Subscription</h2>
            </div>

            <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl border border-black/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white capitalize">
                    {user?.storageLimit > 10737418240 ? 'Business' : user?.storageLimit > 1073741824 ? 'Pro' : 'Free'} Plan
                  </p>
                  <p className="text-xs text-muted">Current status: Active</p>
                </div>
              </div>
              {user?.storageLimit > 1073741824 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={async () => {
                    const ok = await confirm({
                      title: 'Cancel Subscription',
                      message: 'Are you sure you want to downgrade to the Free plan? Your storage limit will be reduced to 1 GB.',
                      confirmText: 'Yes, Downgrade',
                      variant: 'danger'
                    })
                    if (!ok) return
                    try {
                      const { data } = await api.post('/payments/cancel')
                      if (data.success) {
                        toast.success(data.message)
                        const updatedUser = { ...user, storageLimit: data.storageLimit }
                        setUser(updatedUser)
                        localStorage.setItem('cloudvault_user', JSON.stringify(updatedUser))
                      }
                    } catch (err) {
                      toast.error('Failed to cancel subscription.')
                    }
                  }}
                  className="btn-danger text-xs px-4 py-2"
                >
                  Cancel Plan
                </motion.button>
              )}
              {user?.storageLimit <= 10737418240 && (
                <Link to="/pricing">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary text-xs px-4 py-2"
                  >
                    {user?.storageLimit > 1073741824 ? 'Upgrade Plan' : 'Get More Storage'}
                  </motion.button>
                </Link>
              )}
            </div>
          </motion.div>

          {/* Storage */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <StorageUsage />
          </motion.div>

          {/* Security info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
              <div className="w-9 h-9 bg-black/5 rounded-xl flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold text-white">Security</h2>
            </div>
            <div className="space-y-2">
              {['Password hashed with bcrypt (12 rounds)', 'JWT tokens expire in 7 days', 'API rate limiting active'].map((s) => (
                <div key={s} className="flex items-center gap-2 text-xs text-muted">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" /> {s}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default SettingsPage
