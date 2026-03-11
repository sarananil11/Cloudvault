/**
 * File Routes
 * POST   /api/files/upload
 * GET    /api/files
 * GET    /api/files/:id
 * DELETE /api/files/:id
 * PUT    /api/files/rename/:id
 * PUT    /api/files/move/:id
 * PUT    /api/files/favorite/:id
 */

const express = require('express');
const multer = require('multer');
const { storage } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { validateFile } = require('../middleware/fileValidation');
const {
  uploadFiles,
  getFiles,
  getFileById,
  deleteFile,
  renameFile,
  moveFile,
  toggleFavorite,
} = require('../controllers/fileController');

const router = express.Router();

// Configure Multer with Cloudinary storage
const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024,
  },
});

// All file routes are protected
router.use(protect);

router.post('/upload', uploadLimiter, upload.array('files', 10), validateFile, uploadFiles);
router.get('/', getFiles);
router.get('/:id', getFileById);
router.delete('/:id', deleteFile);
router.put('/rename/:id', renameFile);
router.put('/move/:id', moveFile);
router.put('/favorite/:id', toggleFavorite);

module.exports = router;
