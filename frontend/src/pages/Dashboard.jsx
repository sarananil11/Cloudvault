import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Upload, FolderPlus, Files, HardDrive, Clock, TrendingUp,
  ArrowUpRight, Zap, Star
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { toast } from 'sonner'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StorageUsage from '../components/StorageUsage'
import FileCard from '../components/FileCard'
import UploadModal from '../components/UploadModal'
import CreateFolderModal from '../components/CreateFolderModal'
import FilePreviewModal from '../components/FilePreviewModal'
import useFiles from '../hooks/useFiles'
import useFolders from '../hooks/useFolders'
import { formatBytes, formatDate } from '../utils/helpers'

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="card flex items-center gap-4"
  >
    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-extrabold text-white">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  </motion.div>
)

/**
 * Dashboard — main hub showing stats, recent files, and quick actions
 */
const Dashboard = () => {
  const { user, refreshUser } = useAuth()
  const { files, loading, total, fetchFiles, deleteFile, renameFile, toggleFavorite } = useFiles()
  const { folders, fetchFolders } = useFolders()

  const [uploadOpen, setUploadOpen] = useState(false)
  const [folderOpen, setFolderOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const load = useCallback(() => {
    fetchFiles({ sort: '-createdAt', limit: 6 })
    fetchFolders()
    refreshUser()
  }, [fetchFiles, fetchFolders, refreshUser])

  useEffect(() => { load() }, [load])

  const stats = [
    // { icon: Files, label: 'Total Files', value: total, color: '#ffffffff', delay: 0.1 },
    // { icon: HardDrive, label: 'Storage Used', value: formatBytes(user?.storageUsed || 0), color: '#22c55e', delay: 0.15 },
    // { icon: FolderPlus, label: 'Folders', value: folders.length, color: '#f59e0b', delay: 0.2 },
    // { icon: TrendingUp, label: 'Storage Free', value: formatBytes((user?.storageLimit || 0) - (user?.storageUsed || 0)), color: '#06b6d4', delay: 0.25 },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <Navbar onMenuToggle={() => setMenuOpen((o) => !o)} menuOpen={menuOpen} />

      <main className="lg:ml-64 pt-16 p-6 min-h-screen">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-white">
                Welcome back, {user?.name?.split(' ')[0]}
              </h1>
              {user?.storageLimit > 1073741824 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${(user?.storageLimit || 0) > 10737418240 ? 'bg-success text-black' : 'bg-accent text-black'
                  }`}>
                  {(user?.storageLimit || 0) > 10737418240 ? 'Business' : 'Pro'}
                </span>
              )}
            </div>
            <p className="text-muted text-sm mt-0.5">Here's what's happening with your vault today.</p>
          </div>
          <div className="hidden sm:flex gap-3">
            <button onClick={() => setFolderOpen(true)} className="btn-primary text-sm">
              <FolderPlus className="w-4 h-4" /> New Folder
            </button>
            <button onClick={() => setUploadOpen(true)} className="btn-primary text-sm">
              <Upload className="w-4 h-4" /> Upload
            </button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((s) => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent Files */}
          <div className="xl:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted" />
                <h2 className="text-sm font-semibold text-gray-500">Recent Files</h2>
              </div>
              <Link to="/files" className="text-xs text-white hover:underline flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-32 rounded-xl skeleton" />
                ))}
              </div>
            ) : files.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card text-center py-12"
              >
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6 text-accent" />
                </div>
                <p className="text-sm font-medium text-white mb-1">No files yet</p>
                <p className="text-xs text-muted mb-4">Upload your first file to get started</p>
                <button onClick={() => setUploadOpen(true)} className="btn-primary text-sm mx-auto">
                  <Upload className="w-4 h-4" /> Upload Files
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {files.map((file) => (
                  <FileCard
                    key={file._id}
                    file={file}
                    onDelete={async (id) => { await deleteFile(id); await refreshUser() }}
                    onRename={renameFile}
                    onToggleFavorite={toggleFavorite}
                    onPreview={(f) => setPreviewFile(f)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="space-y-6">
            {/* <StorageUsage /> */}

            {/* Quick Actions */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4 text-muted" />
                <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Upload Files', icon: Upload, action: () => setUploadOpen(true), },
                  { label: 'New Folder', icon: FolderPlus, action: () => setFolderOpen(true) },
                  { label: 'Browse Files', icon: Files, action: null, to: '/files' },
                  {
                    label: user?.storageLimit > 1073741824 ? 'Priority Support' : 'Get Help',
                    icon: user?.storageLimit > 1073741824 ? Star : Upload, // Just reuse icons or import new one
                    action: () => toast.info('Support team notified! Higher priority for Pro users.'),
                    accent: user?.storageLimit > 1073741824
                  },
                ].map(({ label, icon: Icon, action, to, accent }) =>
                  to ? (
                    <Link key={label} to={to} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${accent ? 'bg-white text-white' : 'bg-background text-white hover:text-accent'}`}>
                      <Icon className="w-4 h-4" /> {label}
                    </Link>
                  ) : (
                    <button key={label} onClick={action} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${accent ? 'bg-accent text-accent hover:bg-white-hover' : 'bg-background text-white hover:text-accent hover:bg-accent/5'}`}>
                      <Icon className="w-4 h-4" /> {label}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadComplete={load}
      />
      <CreateFolderModal
        isOpen={folderOpen}
        onClose={() => setFolderOpen(false)}
        onCreated={load}
      />

      <FilePreviewModal
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        file={previewFile}
      />
    </div>
  )
}

export default Dashboard
