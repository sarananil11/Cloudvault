import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, FolderPlus } from 'lucide-react'

const FOLDER_COLORS = ['#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#f97316']

/**
 * CreateFolderModal — modal to create a new folder with name and color picker
 */
const CreateFolderModal = ({ isOpen, onClose, onCreated, parentFolderId, createFolder: createFolderFn }) => {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#6366f1')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    const folder = await createFolderFn(name.trim(), parentFolderId || null, color)
    setLoading(false)
    if (folder) {
      setName('')
      setColor('#6366f1')
      onClose()
      onCreated?.()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-card"
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                  <FolderPlus className="w-5 h-5" style={{ color }} />
                </div>
                <h2 className="text-base font-semibold text-white">New Folder</h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-accent/5 text-muted hover:text-accent transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="label">Folder Name</label>
                <input
                  autoFocus
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Documents, Photos, Projects…"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="label">Colour</label>
                <div className="flex gap-2 flex-wrap">
                  {FOLDER_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="w-7 h-7 rounded-full transition-transform hover:scale-110"
                      style={{ background: c, ...(color === c && { outline: `2px solid ${c}`, outlineOffset: '2px' }) }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
                  Cancel
                </button>
                <button type="submit" disabled={!name.trim() || loading} className="btn-primary flex-1 justify-center">
                  {loading ? 'Creating…' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CreateFolderModal
