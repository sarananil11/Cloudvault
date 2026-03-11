import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, CheckCircle, AlertCircle, CloudUpload } from 'lucide-react'
import api from '../utils/api'
import { formatBytes } from '../utils/helpers'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'

const MAX_SIZE = 50 * 1024 * 1024 // 50 MB

/**
 * UploadModal — drag & drop file uploader with per-file progress indicators
 */
const UploadModal = ({ isOpen, onClose, onUploadComplete, currentFolderId }) => {
  const { refreshUser } = useAuth()
  const [uploadQueue, setUploadQueue] = useState([]) // { file, status, progress, error }
  const [uploading, setUploading] = useState(false)

  const updateItem = (name, updates) => {
    setUploadQueue((prev) =>
      prev.map((item) => (item.file.name === name ? { ...item, ...updates } : item))
    )
  }

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    // Handle rejected files
    rejectedFiles.forEach(({ file, errors }) => {
      toast.error(`${file.name}: ${errors[0]?.message || 'Invalid file'}`)
    })

    const newItems = acceptedFiles.map((file) => ({
      file,
      status: 'pending', // pending | uploading | success | error
      progress: 0,
      error: null,
    }))

    setUploadQueue((prev) => [...prev, ...newItems])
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
    const pending = uploadQueue.filter((i) => i.status === 'pending')
    if (!pending.length) return

    setUploading(true)

    for (const item of pending) {
      updateItem(item.file.name, { status: 'uploading', progress: 0 })

      const formData = new FormData()
      formData.append('files', item.file)
      if (currentFolderId) formData.append('folderId', currentFolderId)

      try {
        await api.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            const pct = Math.round((e.loaded / e.total) * 100)
            updateItem(item.file.name, { progress: pct })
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
    await refreshUser() // refresh storage usage
    toast.success('Upload complete!')
    onUploadComplete?.()
  }

  const removeItem = (name) => {
    setUploadQueue((prev) => prev.filter((i) => i.file.name !== name))
  }

  const handleClose = () => {
    setUploadQueue([])
    onClose()
  }

  const successCount = uploadQueue.filter((i) => i.status === 'success').length
  const pendingCount = uploadQueue.filter((i) => i.status === 'pending').length

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-card"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
                  <CloudUpload className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Upload Files</h2>
                  <p className="text-xs text-muted">Max 50MB per file</p>
                </div>
              </div>
              <button onClick={handleClose} className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dropzone */}
            <div className="p-5">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${isDragActive
                  ? 'border-white bg-white/5 scale-[1.02]'
                  : 'border-border hover:border-white/50 hover:bg-white/2'
                  }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-8 h-8 text-muted mx-auto mb-3" />
                <p className="text-sm text-white font-medium mb-1">
                  {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
                </p>
                <p className="text-xs text-muted">or click to browse</p>
              </div>

              {/* File Queue */}
              {uploadQueue.length > 0 && (
                <div className="mt-4 space-y-2 max-h-56 overflow-y-auto">
                  {uploadQueue.map((item) => (
                    <div key={item.file.name} className="bg-background rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        {/* Status icon */}
                        <div className="shrink-0">
                          {item.status === 'success' && <CheckCircle className="w-5 h-5 text-success" />}
                          {item.status === 'error' && <AlertCircle className="w-5 h-5 text-danger" />}
                          {(item.status === '' || item.status === 'uploading') && (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.file.name}</p>
                          <p className="text-xs text-muted">{formatBytes(item.file.size)}</p>
                        </div>

                        {/* Remove button (only for pending) */}
                        {item.status === 'pending' && (
                          <button onClick={() => removeItem(item.file.name)} className="text-muted hover:text-white">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Progress bar */}
                      {item.status === 'uploading' && (
                        <div className="mt-2 h-1 bg-border rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-white rounded-full"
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
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3 p-5 border-t border-border">
              <span className="text-xs text-muted flex-1">
                {uploadQueue.length} file{uploadQueue.length !== 1 ? 's' : ''} selected
                {successCount > 0 && ` · ${successCount} done`}
              </span>
              <button onClick={handleClose} className="btn-primary text-sm px-4 py-2">
                {successCount > 0 ? 'Done' : 'Cancel'}
              </button>
              <button
                onClick={handleUpload}
                disabled={!pendingCount || uploading}
                className="btn-primary text-sm px-4 py-2"
              >
                {uploading ? 'Uploading…' : `Upload ${pendingCount || ''}`}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default UploadModal
