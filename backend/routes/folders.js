/**
 * Folder Routes
 * POST   /api/folders
 * GET    /api/folders
 * DELETE /api/folders/:id
 * PUT    /api/folders/:id
 */

const express = require('express');
const { protect } = require('../middleware/auth');
const { createFolder, getFolders, deleteFolder, renameFolder } = require('../controllers/folderController');

const router = express.Router();

// All folder routes require authentication
router.use(protect);

router.post('/', createFolder);
router.get('/', getFolders);
router.delete('/:id', deleteFolder);
router.put('/:id', renameFolder);

module.exports = router;
