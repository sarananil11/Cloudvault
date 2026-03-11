/**
 * File Controller
 * Handles uploading, listing, downloading, deleting, and renaming files
 */

const File = require('../models/File');
const User = require('../models/User');
const Folder = require('../models/Folder');
const { deleteFromCloudinary } = require('../config/cloudinary');

/**
 * @desc    Upload one or more files
 * @route   POST /api/files/upload
 * @access  Private
 */
const uploadFiles = async (req, res, next) => {
  try {
    const files = req.files;
    const { folderId } = req.body;

    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded.' });
    }

    // Validate folderId if provided
    if (folderId) {
      const folder = await Folder.findOne({ _id: folderId, userId: req.user.id });
      if (!folder) {
        return res.status(404).json({ success: false, message: 'Folder not found.' });
      }
    }

    // Calculate total size of new uploads
    const totalNewSize = files.reduce((sum, f) => sum + f.size, 0);

    // Check if user has enough storage
    const user = await User.findById(req.user.id);
    if (user.storageUsed + totalNewSize > user.storageLimit) {
      return res.status(400).json({ success: false, message: 'Storage limit exceeded.' });
    }

    // Determine resource type from MIME type
    const getResourceType = (mimetype) => {
      if (mimetype.startsWith('image/') || mimetype === 'application/pdf') return 'image';
      if (mimetype.startsWith('video/')) return 'video';
      return 'raw';
    };

    // Create file documents in MongoDB
    const savedFiles = await Promise.all(
      files.map((file) => {
        // Cloudinary public_id from multer-storage-cloudinary includes folder
        // but destroy() needs the full public_id or just ID depending on config.
        // We'll store what Multer gives us as the public_id.
        return File.create({
          filename: file.filename || file.originalname,
          originalName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          cloudUrl: file.path,
          publicId: file.filename, // This should be the correct public_id from Cloudinary
          resourceType: getResourceType(file.mimetype),
          userId: req.user.id,
          folderId: folderId || null,
        });
      })
    );

    // Update user's storage usage
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { storageUsed: totalNewSize },
    });

    res.status(201).json({
      success: true,
      message: `${savedFiles.length} file(s) uploaded successfully.`,
      files: savedFiles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all files for the authenticated user
 * @route   GET /api/files
 * @access  Private
 */
const getFiles = async (req, res, next) => {
  try {
    const { folderId, search, sort = '-createdAt', page = 1, limit = 20 } = req.query;

    // Build query filter
    const filter = { userId: req.user.id };

    // Filter by folder (or root if no folderId)
    if (folderId) {
      filter.folderId = folderId;
    } else if (folderId === '') {
      filter.folderId = null;
    }

    // Full-text search by original file name
    if (search) {
      filter.originalName = { $regex: search, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await File.countDocuments(filter);
    const files = await File.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      files,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single file by ID
 * @route   GET /api/files/:id
 * @access  Private
 */
const getFileById = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    res.json({ success: true, file });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a file
 * @route   DELETE /api/files/:id
 * @access  Private
 */
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    // Remove from Cloudinary
    if (file.publicId) {
      await deleteFromCloudinary(file.publicId, file.resourceType);
    }

    // Decrement user storage
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { storageUsed: -file.fileSize },
    });

    await file.deleteOne();

    res.json({ success: true, message: 'File deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Rename a file
 * @route   PUT /api/files/rename/:id
 * @access  Private
 */
const renameFile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'New name is required.' });
    }

    const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    // Preserve the extension when renaming
    const ext = file.originalName.includes('.') ? '.' + file.originalName.split('.').pop() : '';
    const baseName = name.trim().replace(/\.[^/.]+$/, ''); // Remove extension if user added one
    file.originalName = baseName + ext;
    await file.save();

    res.json({ success: true, message: 'File renamed successfully.', file });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Move a file to a different folder
 * @route   PUT /api/files/move/:id
 * @access  Private
 */
const moveFile = async (req, res, next) => {
  try {
    const { folderId } = req.body;

    // Validate destination folder
    if (folderId) {
      const folder = await Folder.findOne({ _id: folderId, userId: req.user.id });
      if (!folder) {
        return res.status(404).json({ success: false, message: 'Destination folder not found.' });
      }
    }

    const file = await File.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { folderId: folderId || null },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    res.json({ success: true, message: 'File moved successfully.', file });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle favourite status of a file
 * @route   PUT /api/files/favorite/:id
 * @access  Private
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    file.isFavorite = !file.isFavorite;
    await file.save();
    res.json({ success: true, file });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadFiles, getFiles, getFileById, deleteFile, renameFile, moveFile, toggleFavorite };
