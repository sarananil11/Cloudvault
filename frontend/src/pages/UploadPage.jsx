import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { CloudUpload, Upload, CheckCircle, AlertCircle, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import { formatBytes } from '../utils/helpers'
import api from '../utils/api'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

const MAX_SIZE = 50 * 1024 * 1024

/**
 * UploadPage — standalone upload page with full-page dropzone
 */
const UploadPage = () => {
  const { refreshUser } = useAuth()
  const [queue, setQueue] = useState([])
  const [uploading, setUploading] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const updateItem = (name, updates) => {
    setQueue((prev) => prev.map((i) => (i.file.name === name ? { ...i, ...updates } : i)))
  }

  const onDrop = useCallback((accepted, rejected) => {
    rejected.forEach(({ file, errors }) => {
      toast.error(`${file.name}: ${errors[0]?.message}`)
    })
    setQueue((prev) => [
      ...prev,
      ...accepted.map((file) => ({ file, status: 'pending', progress: 0, error: null })),
    ])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    multiple: true,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.svg'],
      'application/pdf': ['.pdf'],
    },
  })

  const handleUpload = async () => {
    const pending = queue.filter((i) => i.status === 'pending')
    if (!pending.length) return
    setUploading(true)

    for (const item of pending) {
      updateItem(item.file.name, { status: 'uploading', progress: 0 })
      const formData = new FormData()
      formData.append('files', item.file)
      try {
        await api.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            updateItem(item.file.name, { progress: Math.round((e.loaded / e.total) * 100) })
          },
        })
        updateItem(item.file.name, { status: 'success', progress: 100 })
      } catch (err) {
        const msg = err.response?.data?.message || 'Upload failed'
        updateItem(item.file.name, { status: 'error', error: msg })
        toast.error(`${item.file.name}: ${msg}`)
      }
    }

    setUploading(false)
    await refreshUser()
    toast.success('Upload complete!')
  }

  const clearDone = () => {
    setQueue((prev) => prev.filter((i) => i.status !== 'success'))
  }

  const pendingCount = queue.filter((i) => i.status === 'pending').length

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <Navbar onMenuToggle={() => setMenuOpen((o) => !o)} menuOpen={menuOpen} />

      <main className="lg:ml-64 pt-16 p-6">
        <div className="mb-6">
          <h1 className="text-xl font-extrabold text-whit">Upload Files</h1>
          <p className="text-xs text-muted mt-0.5">Maximum 50MB per file • Multiple files supported</p>
        </div>

        {/* Full-page dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 mb-6 ${isDragActive ? 'border-accent bg-accent/5 scale-[1.01] shadow-glow' : 'border-border hover:border-accent/50 hover:bg-accent/2'
            }`}
        >
          <input {...getInputProps()} />
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <CloudUpload className="w-14 h-14 text-muted mx-auto mb-4" />
            <p className="text-lg font-bold text-white mb-2">
              {isDragActive ? ' Drop your files here!' : 'Drag & drop your files'}
            </p>
            <p className="text-sm text-muted mb-4">or</p>
            <span className="btn-primary bg-white text-black inline-flex text-sm">
              <Upload className="w-4 h-4" /> Browse Files
            </span>
            <p className="text-xs text-muted mt-4">Supports Images (JPEG, PNG, GIF, WebP, SVG) and PDF documents</p>
          </motion.div>
        </div>

        {/* Queue */}
        {queue.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-accent">Upload Queue ({queue.length})</h2>
              <button onClick={clearDone} className="text-xs text-muted hover:text-accent transition-colors">
                Clear done
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {queue.map((item) => (
                <div key={item.file.name} className="bg-background rounded-xl p-3">
                  <div className="flex items-center gap-3">
                    {item.status === 'success' && <CheckCircle className="w-5 h-5 text-success shrink-0" />}
                    {item.status === 'error' && <AlertCircle className="w-5 h-5 text-danger shrink-0" />}
                    {(item.status === 'pending' || item.status === 'uploading') && (
                      <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-accent truncate">{item.file.name}</p>
                      <p className="text-xs text-muted">{formatBytes(item.file.size)}</p>
                    </div>
                    {item.status === 'pending' && (
                      <button onClick={() => setQueue((prev) => prev.filter((i) => i.file.name !== item.file.name))} className="text-muted hover:text-accent">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    {item.status === 'uploading' && (
                      <span className="text-xs text-accent font-medium">{item.progress}%</span>
                    )}
                  </div>
                  {item.status === 'uploading' && (
                    <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-accent rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${item.progress}%` }}
                        transition={{ ease: 'easeOut' }}
                      />
                    </div>
                  )}
                  {item.error && <p className="text-xs text-danger mt-1">{item.error}</p>}
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-4 pt-4 border-t border-border">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleUpload}
                disabled={!pendingCount || uploading}
                className="btn-primary text-sm"
              >
                {uploading ? 'Uploading…' : `Upload ${pendingCount} file${pendingCount !== 1 ? 's' : ''}`}
              </motion.button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default UploadPage
