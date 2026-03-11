import { motion } from 'framer-motion'
import { HardDrive } from 'lucide-react'
import { formatBytes, storagePercentage, storageColor } from '../utils/helpers'
import { useAuth } from '../context/AuthContext'

/**
 * StorageUsage — compact storage usage card with animated progress bar
 */
const StorageUsage = ({ className = '' }) => {
  const { user } = useAuth()

  const used = user?.storageUsed || 0
  const limit = user?.storageLimit || 1073741824
  const pct = storagePercentage(used, limit)
  const color = storageColor(pct)

  return (
    <div className={`card ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center">
          <HardDrive className="w-5 h-5 text-black" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Storage</p>
          <p className="text-xs text-muted">{formatBytes(used)} used of {formatBytes(limit)}</p>
        </div>
        <div className="ml-auto">
          <span className="text-2xl font-bold" style={{ color }}>{pct}%</span>
        </div>
      </div>

      {/* Animated progress bar */}
      <div className="h-2 bg-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>

      <div className="flex justify-between mt-2">
        <span className="text-xs text-muted">Used: {formatBytes(used)}</span>
        <span className="text-xs text-muted">Free: {formatBytes(limit - used)}</span>
      </div>
    </div>
  )
}

export default StorageUsage
