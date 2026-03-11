import { useState, useCallback } from 'react'
import api from '../utils/api'
import { toast } from 'sonner'

/**
 * useFiles — hook for managing files (fetch, delete, rename, move, favorite)
 */
const useFiles = () => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)

  /**
   * Fetch files from the API
   * @param {object} params — query parameters (folderId, search, sort, page)
   */
  const fetchFiles = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const { data } = await api.get('/files', { params })
      setFiles(data.files)
      setTotal(data.total)
      setPage(data.page)
      setPages(data.pages)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load files.')
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Delete a file by ID
   */
  const deleteFile = useCallback(async (id) => {
    try {
      await api.delete(`/files/${id}`)
      setFiles((prev) => prev.filter((f) => f._id !== id))
      setTotal((prev) => prev - 1)
      toast.success('File deleted.')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete file.')
      return false
    }
  }, [])

  /**
   * Rename a file by ID
   */
  const renameFile = useCallback(async (id, name) => {
    try {
      const { data } = await api.put(`/files/rename/${id}`, { name })
      setFiles((prev) => prev.map((f) => (f._id === id ? data.file : f)))
      toast.success('File renamed.')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to rename file.')
      return false
    }
  }, [])

  /**
   * Move a file to a folder
   */
  const moveFile = useCallback(async (id, folderId) => {
    try {
      await api.put(`/files/move/${id}`, { folderId })
      setFiles((prev) => prev.filter((f) => f._id !== id))
      toast.success('File moved.')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move file.')
      return false
    }
  }, [])

  /**
   * Toggle favourite on a file
   */
  const toggleFavorite = useCallback(async (id) => {
    try {
      const { data } = await api.put(`/files/favorite/${id}`)
      setFiles((prev) => prev.map((f) => (f._id === id ? data.file : f)))
    } catch (err) {
      toast.error('Failed to update favourite.')
    }
  }, [])

  return {
    files,
    loading,
    total,
    page,
    pages,
    setFiles,
    fetchFiles,
    deleteFile,
    renameFile,
    moveFile,
    toggleFavorite,
  }
}

export default useFiles
