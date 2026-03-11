import { useState, useCallback } from 'react'
import api from '../utils/api'
import { toast } from 'sonner'

/**
 * useFolders — hook for managing folders (fetch, create, delete, rename)
 */
const useFolders = () => {
  const [folders, setFolders] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchFolders = useCallback(async (parentFolder = null) => {
    setLoading(true)
    try {
      const params = {}
      if (parentFolder) params.parentFolder = parentFolder
      const { data } = await api.get('/folders', { params })
      setFolders(data.folders)
    } catch (err) {
      toast.error('Failed to load folders.')
    } finally {
      setLoading(false)
    }
  }, [])

  const createFolder = useCallback(async (name, parentFolder = null, color = '#6366f1') => {
    try {
      const { data } = await api.post('/folders', { name, parentFolder, color })
      setFolders((prev) => [data.folder, ...prev])
      toast.success(`Folder "${name}" created.`)
      return data.folder
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create folder.')
      return null
    }
  }, [])

  const deleteFolder = useCallback(async (id) => {
    try {
      await api.delete(`/folders/${id}`)
      setFolders((prev) => prev.filter((f) => f._id !== id))
      toast.success('Folder deleted.')
      return true
    } catch (err) {
      toast.error('Failed to delete folder.')
      return false
    }
  }, [])

  const renameFolder = useCallback(async (id, name) => {
    try {
      const { data } = await api.put(`/folders/${id}`, { name })
      setFolders((prev) => prev.map((f) => (f._id === id ? data.folder : f)))
      toast.success('Folder renamed.')
      return true
    } catch (err) {
      toast.error('Failed to rename folder.')
      return false
    }
  }, [])

  return { folders, loading, setFolders, fetchFolders, createFolder, deleteFolder, renameFolder }
}

export default useFolders
