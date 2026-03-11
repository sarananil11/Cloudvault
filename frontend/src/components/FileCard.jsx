import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Image, FileText, Film, Music, Archive, FileSpreadsheet,
  Presentation, File, Download, Trash2, Pencil, Star, MoreVertical, FolderOpen, Share2, Lock
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { formatBytes, formatDate, getFileCategory, truncate } from '../utils/helpers'
import { toast } from 'sonner'

// Map file category to icon and color
const fileConfig = {
  image: { icon: Image, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
  video: { icon: Film, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  audio: { icon: Music, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  pdf: { icon: FileText, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  doc: { icon: FileText, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  spreadsheet: { icon: FileSpreadsheet, color: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
  presentation: { icon: Presentation, color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  archive: { icon: Archive, color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
  text: { icon: FileText, color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  other: { icon: File, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
}

/**
 * FileCard — displays a single file in grid view with actions dropdown
 */
const FileCard = ({ file, onDelete, onRename, onToggleFavorite, onPreview, viewMode = 'grid' }) => {
  const { user } = useAuth()
  const isPro = user?.storageLimit > 1073741824
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState('')

  const handleShare = () => {
    if (!isPro) {
      toast.error('Sharing is a Pro feature. Upgrade to unlock!')
      return
    }
    navigator.clipboard.writeText(file.cloudUrl)
    toast.success('Link copied to clipboard!')
    setMenuOpen(false)
  }

  const category = getFileCategory(file.fileType, file.originalName)
  const { icon: Icon, color, bg } = fileConfig[category] || fileConfig.other

  const handleRenameSubmit = async (e) => {
    e.preventDefault()
    if (newName.trim()) {
      await onRename(file._id, newName.trim())
    }
    setRenaming(false)
    setNewName('')
  }

  const handleFileClick = () => {
    if (onPreview) {
      onPreview(file)
    } else if (file.cloudUrl) {
      window.open(file.cloudUrl, '_blank')
    }
  }

  const handleDownload = (e) => {
    if (e) e.stopPropagation()
    // For forcing download, we can use the 'download' flag in Cloudinary if we wanted,
    // but for now, we'll just open the URL.
    window.location.href = file.cloudUrl
  }

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={handleFileClick}
        className="flex items-center gap-4 p-3 bg-card border border-border rounded-xl hover:border-accent/30 transition-all group cursor-pointer"
      >
        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>

        <div className="flex-1 min-w-0">
          {renaming ? (
            <form onSubmit={handleRenameSubmit} className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <input
                autoFocus
                className="input text-sm py-1 flex-1"
                defaultValue={file.originalName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={() => setRenaming(false)}
              />
            </form>
          ) : (
            <p className="text-sm font-medium text-white truncate">{file.originalName}</p>
          )}
          <p className="text-xs text-muted">{formatDate(file.createdAt)} · {formatBytes(file.fileSize)}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(file._id) }}
            className={`p-1.5 rounded-lg hover:bg-green-400 transition-colors ${file.isFavorite ? 'text-warning' : 'text-muted'}`}
          >
            <Star className="w-4 h-4" fill={file.isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleShare() }}
            className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
          >
            {isPro ? <Share2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDownload() }}
            className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setRenaming(true); setNewName(file.originalName) }}
            className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(file._id) }}
            className="p-1.5 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    )
  }

  // Grid view
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      onClick={handleFileClick}
      className="relative bg-card border border-border rounded-xl p-4 hover:border-accent/40 transition-all group cursor-pointer"
    >
      {/* Favourite badge */}
      {file.isFavorite && (
        <div className="absolute top-3 left-3">
          <Star className="w-4 h-4 text-warning" fill="currentColor" />
        </div>
      )}

      {/* Menu button */}
      <div className="absolute top-3 right-3">
        <div className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o) }}
            className="p-1 rounded-lg hover:bg-accent/10 text-muted opacity-0 group-hover:opacity-100 transition-all"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.1 }}
                className="absolute right-0 top-8 w-40 bg-[#1a1a1a] border border-border rounded-xl shadow-card z-20 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <button onClick={() => { onToggleFavorite(file._id); setMenuOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-accent hover:bg-accent/5">
                  <Star className="w-3.5 h-3.5" /> {file.isFavorite ? 'Unfavourite' : 'Favourite'}
                </button>
                <button onClick={handleShare} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-accent hover:bg-accent/5">
                  <Share2 className="w-3.5 h-3.5" /> Share
                  {!isPro && <Lock className="w-3 h-3 ml-auto opacity-40" />}
                </button>
                <button onClick={() => { handleDownload(); setMenuOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-accent hover:bg-accent/5">
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button onClick={() => { setRenaming(true); setNewName(file.originalName); setMenuOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-accent hover:bg-accent/5">
                  <Pencil className="w-3.5 h-3.5" /> Rename
                </button>
                <button onClick={() => { onDelete(file._id); setMenuOpen(false) }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger/10">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Icon or Preview */}
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 overflow-hidden bg-background/50" style={{ background: bg }}>
        {(category === 'image' || category === 'pdf') && file.cloudUrl ? (
          <img
            src={category === 'pdf' ? file.cloudUrl.replace(/\.pdf$/i, '.jpg') : file.cloudUrl}
            alt=""
            className="w-full h-full object-cover rounded-xl"
            onError={(e) => {
              // If PDF preview fails (e.g. old raw file), fallback to icon
              e.target.style.display = 'none'
              e.target.nextSibling.style.display = 'block'
            }}
          />
        ) : null}
        <Icon
          className="w-6 h-6"
          style={{
            color,
            display: (category === 'image' || category === 'pdf') && file.cloudUrl ? 'none' : 'block'
          }}
        />
      </div>

      {/* Name */}
      {renaming ? (
        <form onSubmit={handleRenameSubmit} onClick={(e) => e.stopPropagation()}>
          <input
            autoFocus
            className="input text-xs py-1 w-full"
            defaultValue={file.originalName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={() => setRenaming(false)}
          />
        </form>
      ) : (
        <p className="text-sm font-medium text-white truncate mb-1">{truncate(file.originalName, 22)}</p>
      )}
      <p className="text-xs text-muted">{formatBytes(file.fileSize)}</p>
    </motion.div>
  )
}

export default FileCard
