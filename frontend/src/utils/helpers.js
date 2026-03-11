/**
 * Utility helpers used across components
 */

/**
 * Format bytes into human-readable size string
 * @param {number} bytes
 * @param {number} decimals
 */
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

/**
 * Format a date string into a friendly format
 * @param {string|Date} date
 */
export const formatDate = (date) => {
  if (!date) return 'Unknown'
  const d = new Date(date)
  if (isNaN(d.getTime())) return 'Unknown'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d)
}

/**
 * Get file extension from filename
 * @param {string} filename
 */
export const getExtension = (filename) => {
  return filename.split('.').pop()?.toLowerCase() || ''
}

/**
 * Return a category string based on MIME type
 * @param {string} mimeType
 */
export const getFileCategory = (mimeType, filename = '') => {
  if (!mimeType) return 'other'
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.startsWith('audio/')) return 'audio'
  if (mimeType === 'application/pdf' || mimeType === 'application/x-pdf' || getExtension(filename) === 'pdf') return 'pdf'
  if (mimeType.includes('word')) return 'doc'
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'spreadsheet'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'presentation'
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) return 'archive'
  if (mimeType.startsWith('text/')) return 'text'
  return 'other'
}

/**
 * Calculate storage usage percentage
 * @param {number} used - bytes used
 * @param {number} limit - bytes limit
 */
export const storagePercentage = (used, limit) => {
  if (!limit) return 0
  return Math.min(Math.round((used / limit) * 100), 100)
}

/**
 * Truncate a string to a given max length
 */
export const truncate = (str, maxLength = 30) => {
  if (!str) return ''
  return str.length > maxLength ? str.slice(0, maxLength) + '…' : str
}

/**
 * Build a color string based on storage % for the progress bar
 */
export const storageColor = (percentage) => {
  if (percentage < 60) return '#22c55e'   // green
  if (percentage < 85) return '#f59e0b'   // amber
  return '#ef4444'                         // red
}
