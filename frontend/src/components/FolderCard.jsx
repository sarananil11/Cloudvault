import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FolderOpen, MoreVertical, Trash2, Pencil, ChevronRight } from 'lucide-react'
import { formatDate, truncate } from '../utils/helpers'

/**
 * FolderCard — displays a folder with rename/delete actions
 */
const FolderCard = ({ folder, onClick, onDelete, onRename }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState('')

  const handleRenameSubmit = async (e) => {
    e.preventDefault()
    if (newName.trim()) {
      await onRename(folder._id, newName.trim())
    }
    setRenaming(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      className="relative bg-card border border-border rounded-xl p-4 hover:border-accent/40 transition-all group cursor-pointer"
      onClick={() => !menuOpen && !renaming && onClick(folder)}
    >
      {/* Menu */}
      <div className="absolute top-3 right-3" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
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
              className="absolute right-0 top-8 w-36 bg-[#1a1a1a] border border-border rounded-xl shadow-card z-20 overflow-hidden"
            >
              <button
                onClick={() => { setRenaming(true); setNewName(folder.name); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted hover:text-accent hover:bg-accent/5"
              >
                <Pencil className="w-3.5 h-3.5" /> Rename
              </button>
              <button
                onClick={() => { onDelete(folder._id); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger/10"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Folder icon */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${folder.color}20` }}
      >
        <FolderOpen className="w-6 h-6" style={{ color: folder.color || '#6366f1' }} />
      </div>

      {/* Name */}
      {renaming ? (
        <form onSubmit={handleRenameSubmit} onClick={(e) => e.stopPropagation()}>
          <input
            autoFocus
            className="input text-xs py-1 w-full"
            defaultValue={folder.name}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={() => setRenaming(false)}
          />
        </form>
      ) : (
        <p className="text-sm font-medium text-accent truncate mb-1">{truncate(folder.name, 22)}</p>
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">{formatDate(folder.createdAt)}</p>
        <ChevronRight className="w-3.5 h-3.5 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </motion.div>
  )
}

export default FolderCard
