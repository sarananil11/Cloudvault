import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, List, SlidersHorizontal, Upload } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import FileCard from '../components/FileCard'
import SearchBar from '../components/SearchBar'
import UploadModal from '../components/UploadModal'
import FilePreviewModal from '../components/FilePreviewModal'
import useFiles from '../hooks/useFiles'
import { useAuth } from '../context/AuthContext'

const SORT_OPTIONS = [
  { label: 'Newest first', value: '-createdAt' },
  { label: 'Oldest first', value: 'createdAt' },
  { label: 'Name A–Z', value: 'originalName' },
  { label: 'Name Z–A', value: '-originalName' },
  { label: 'Largest', value: '-fileSize' },
  { label: 'Smallest', value: 'fileSize' },
]

/**
 * FileManager — browse all files with grid/list toggle, search, and sorting
 */
const FileManager = () => {
  const { refreshUser } = useAuth()
  const { files, loading, total, fetchFiles, deleteFile, renameFile, toggleFavorite } = useFiles()
  const [viewMode, setViewMode] = useState('grid')
  const [sort, setSort] = useState('-createdAt')
  const [search, setSearch] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const load = useCallback(() => {
    fetchFiles({ sort, search })
  }, [fetchFiles, sort, search])

  useEffect(() => { load() }, [load])

  const handleSearch = useCallback((val) => {
    setSearch(val)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <Navbar onMenuToggle={() => setMenuOpen((o) => !o)} menuOpen={menuOpen} />

      <main className="lg:ml-64 pt-16 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-extrabold text-white">My Files</h1>
            <p className="text-xs text-muted mt-0.5">{total} file{total !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setUploadOpen(true)} className="btn-primary text-black bg-white text-sm self-start sm:self-auto">
            <Upload className="w-4 h-4" /> Upload
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <SearchBar onSearch={handleSearch} className="flex-1" />

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input w-auto min-w-[160px] cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {/* View toggle */}
          <div className="flex items-center bg-card border border-border rounded-lg p-1 gap-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white text-black' : 'text-muted hover:text-accent'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white text-black' : 'text-muted hover:text-accent'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Files */}
        {loading ? (
          <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1'}`}>
            {[...Array(10)].map((_, i) => (
              <div key={i} className={`rounded-xl skeleton ${viewMode === 'grid' ? 'h-32' : 'h-14'}`} />
            ))}
          </div>
        ) : files.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-16"
          >
            <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Upload className="w-7 h-7 text-white" />
            </div>
            <p className="text-sm font-medium text-white mb-1">
              {search ? `No files matching "${search}"` : 'No files yet'}
            </p>
            <p className="text-xs text-muted mb-4">
              {search ? 'Try a different search term.' : 'Upload your first file to get started.'}
            </p>
            {!search && (
              <button onClick={() => setUploadOpen(true)} className="btn-primary text-sm mx-auto">
                <Upload className="w-4 h-4" /> Upload Files
              </button>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <div
              key={viewMode}
              className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1'}`}
            >
              {files.map((file) => (
                <FileCard
                  key={file._id}
                  file={file}
                  viewMode={viewMode}
                  onDelete={async (id) => { await deleteFile(id); await refreshUser() }}
                  onRename={renameFile}
                  onToggleFavorite={toggleFavorite}
                  onPreview={(f) => setPreviewFile(f)}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadComplete={load}
      />

      <FilePreviewModal
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        file={previewFile}
      />
    </div>
  )
}

export default FileManager
