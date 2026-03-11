import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { FolderPlus, FolderOpen, ChevronRight, Home } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import FolderCard from '../components/FolderCard'
import FileCard from '../components/FileCard'
import CreateFolderModal from '../components/CreateFolderModal'
import UploadModal from '../components/UploadModal'
import FilePreviewModal from '../components/FilePreviewModal'
import useFolders from '../hooks/useFolders'
import useFiles from '../hooks/useFiles'
import { useAuth } from '../context/AuthContext'

/**
 * FoldersPage — browse folders with breadcrumb navigation and file listing within folders
 */
const FoldersPage = () => {
  const { refreshUser } = useAuth()
  const { folders, loading: foldersLoading, fetchFolders, createFolder, deleteFolder, renameFolder } = useFolders()
  const { files, loading: filesLoading, fetchFiles, deleteFile, renameFile, toggleFavorite } = useFiles()

  const [breadcrumbs, setBreadcrumbs] = useState([]) // [{ _id, name }]
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const currentFolderId = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1]._id : null

  const loadContents = useCallback(() => {
    fetchFolders(currentFolderId)
    if (currentFolderId) {
      fetchFiles({ folderId: currentFolderId })
    }
  }, [fetchFolders, fetchFiles, currentFolderId])

  useEffect(() => { loadContents() }, [loadContents])

  const navigateInto = (folder) => {
    setBreadcrumbs((prev) => [...prev, { _id: folder._id, name: folder.name }])
  }

  const navigateTo = (index) => {
    setBreadcrumbs((prev) => prev.slice(0, index + 1))
  }

  const navigateToRoot = () => {
    setBreadcrumbs([])
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <Navbar onMenuToggle={() => setMenuOpen((o) => !o)} menuOpen={menuOpen} />

      <main className="lg:ml-64 pt-16 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-extrabold text-white">Folders</h1>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1 mt-1 flex-wrap">
              <button onClick={navigateToRoot} className="flex items-center gap-1 text-xs text-muted hover:text-white transition-colors">
                <Home className="w-3 h-3" /> Root
              </button>
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb._id} className="flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-muted" />
                  <button
                    onClick={() => navigateTo(i)}
                    className={`text-xs transition-colors ${i === breadcrumbs.length - 1 ? 'text-accent font-medium' : 'text-muted hover:text-accent'}`}
                  >
                    {crumb.name}
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            {currentFolderId && (
              <button onClick={() => setUploadOpen(true)} className="btn-secondary text-sm">
                Upload Here
              </button>
            )}
            <button onClick={() => setFolderModalOpen(true)} className="btn-primary text-sm">
              <FolderPlus className="w-4 h-4" /> New Folder
            </button>
          </div>
        </div>

        {/* Folders */}
        {foldersLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-xl skeleton" />
            ))}
          </div>
        ) : folders.length === 0 && (!currentFolderId || files.length === 0) ? (
          !currentFolderId && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card text-center py-16 mb-6"
            >
              <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderOpen className="w-7 h-7 text-white" />
              </div>
              <p className="text-sm font-medium text-white mb-1">No folders yet</p>
              <p className="text-xs text-muted mb-4">Create a folder to organise your files</p>
              <button onClick={() => setFolderModalOpen(true)} className="btn-primary text-sm mx-auto">
                <FolderPlus className="w-4 h-4" /> Create Folder
              </button>
            </motion.div>
          )
        ) : (
          folders.length > 0 && (
            <div>
              <p className="text-xs text-muted font-medium uppercase tracking-wider mb-3">Folders ({folders.length})</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                {folders.map((folder) => (
                  <FolderCard
                    key={folder._id}
                    folder={folder}
                    onClick={navigateInto}
                    onDelete={async (id) => { await deleteFolder(id); loadContents() }}
                    onRename={renameFolder}
                  />
                ))}
              </div>
            </div>
          )
        )}

        {/* Files inside current folder */}
        {currentFolderId && !filesLoading && files.length > 0 && (
          <div>
            <p className="text-xs text-muted font-medium uppercase tracking-wider mb-3">Files ({files.length})</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {files.map((file) => (
                <FileCard
                  key={file._id}
                  file={file}
                  onDelete={async (id) => { await deleteFile(id); await refreshUser(); loadContents() }}
                  onRename={renameFile}
                  onToggleFavorite={toggleFavorite}
                  onPreview={(f) => setPreviewFile(f)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <CreateFolderModal
        isOpen={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        onCreated={loadContents}
        parentFolderId={currentFolderId}
        createFolder={createFolder}
      />
      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadComplete={loadContents}
        currentFolderId={currentFolderId}
      />

      <FilePreviewModal
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        file={previewFile}
      />
    </div>
  )
}

export default FoldersPage
