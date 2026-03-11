import { useState, createContext, useContext, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, HelpCircle } from 'lucide-react'

const ConfirmContext = createContext(null)

export const ConfirmProvider = ({ children }) => {
  const [config, setConfig] = useState(null)

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setConfig({
        ...options,
        resolve,
      })
    })
  }, [])

  const handleClose = (value) => {
    if (config?.resolve) config.resolve(value)
    setConfig(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AnimatePresence>
        {config && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => handleClose(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-white border border-border rounded-2xl p-6 shadow-2xl overflow-hidden"
            >
              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${config.variant === 'danger' ? 'bg-danger/10' : 'bg-accent/10'}`}>
                  {config.variant === 'danger' ? (
                    <AlertCircle className="w-5 h-5 text-danger" />
                  ) : (
                    <HelpCircle className="w-5 h-5 text-accent" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-500 leading-tight">
                    {config.title || 'Are you sure?'}
                  </h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {config.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  onClick={() => handleClose(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-black  transition-colors"
                >
                  {config.cancelText || 'Cancel'}
                </button>
                <button
                  onClick={() => handleClose(true)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${config.variant === 'danger'
                    ? 'bg-danger text-white hover:bg-danger/90'
                    : 'bg-green-500 text-white hover:bg-green-500-hover'
                    }`}
                >
                  {config.confirmText || 'Confirm'}
                </button>
              </div>

              {/* Decorative accent for danger */}
              {config.variant === 'danger' && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-danger/50" />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  )
}

export const useConfirm = () => {
  const ctx = useContext(ConfirmContext)
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider')
  return ctx
}
