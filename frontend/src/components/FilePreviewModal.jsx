import { X, Download, FileText } from 'lucide-react'
import { useState } from 'react'

/**
 * FilePreviewModal — basic modal for previewing images and PDFs
 */
const FilePreviewModal = ({ isOpen, onClose, file }) => {
  const [showPdfReader, setShowPdfReader] = useState(false)

  if (!isOpen || !file) return null

  // Check if PDF or image
  const isPDF = file.fileType === 'application/pdf' || file.originalName?.toLowerCase().endsWith('.pdf')
  const isImage = file.fileType?.startsWith('image/') || 
                  ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].some(ext => file.originalName?.toLowerCase().endsWith(ext))

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = file.cloudUrl
    link.download = file.originalName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleClose = () => {
    setShowPdfReader(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
      {/* Modal Container */}
      <div className="bg-[#1a1a1a] w-full max-w-4xl max-h-[90vh] rounded-lg shadow-xl border border-gray-800 flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-white truncate">
              {file.originalName}
            </h3>
            <p className="text-xs text-gray-400">
              {isPDF ? 'PDF Document' : isImage ? 'Image' : 'File'}
            </p>
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={handleDownload}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleClose}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 bg-[#0f0f0f]">
          <div className="h-full flex items-center justify-center">
            
            {/* Image Preview */}
            {isImage && (
              <img
                src={file.cloudUrl}
                alt={file.originalName}
                className="max-w-full max-h-[70vh] object-contain rounded"
              />
            )}

            {/* PDF Preview */}
            {isPDF && (
              <div className="w-full h-full flex flex-col items-center gap-4">
                {showPdfReader ? (
                  <div className="w-full h-[70vh] bg-white rounded overflow-hidden">
                    <iframe
                      src={file.cloudUrl}
                      className="w-full h-full border-0"
                      title="PDF Viewer"
                    />
                    <button
                      onClick={() => setShowPdfReader(false)}
                      className="fixed top-20 left-4 px-3 py-1.5 bg-black/80 text-white text-sm rounded hover:bg-black transition-colors"
                    >
                      ← Back
                    </button>
                  </div>
                ) : (
                  <>
                    {/* PDF Preview Image */}
                    <div className="relative mb-4">
                      <img
                        src={file.cloudUrl.includes('/upload/')
                          ? file.cloudUrl.replace('/upload/', '/upload/f_jpg,pg_1,w_600/')
                          : file.cloudUrl}
                        alt="PDF Preview"
                        className="max-w-full max-h-[50vh] rounded border border-gray-800"
                      />
                    </div>

                    {/* PDF Actions */}
                    <button
                      onClick={() => setShowPdfReader(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-white text-black font-medium rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Open PDF Reader
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Unsupported File Type */}
            {!isImage && !isPDF && (
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-300 mb-3">Preview not available</p>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 bg-white text-black text-sm font-medium rounded hover:bg-gray-200 transition-colors"
                >
                  Download File
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FilePreviewModal