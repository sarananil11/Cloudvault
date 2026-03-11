/**
 * File Validation Middleware
 * Validates file type and size before passing to the controller
 */

const path = require('path');

// Allowed MIME types for upload
const ALLOWED_MIME_TYPES = [
  // Images
  'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  // Documents
  'application/pdf',
];

// Maximum file size (from env or default 50MB)
const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024;

/**
 * Middleware to validate uploaded file type and size
 */
const validateFile = (req, res, next) => {
  if (!req.file && !req.files?.length) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded.',
    });
  }

  const files = req.files || [req.file];

  for (const file of files) {
    // Check MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `File type '${file.mimetype}' is not allowed.`,
      });
    }

    // Check file size
    if (file.size > MAX_SIZE) {
      return res.status(400).json({
        success: false,
        message: `File '${file.originalname}' exceeds the maximum size of ${MAX_SIZE / (1024 * 1024)}MB.`,
      });
    }
  }

  next();
};

module.exports = { validateFile, ALLOWED_MIME_TYPES };
