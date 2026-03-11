/**
 * Folder Controller
 * Handles creating, listing, and deleting folders
 */

const Folder = require('../models/Folder');
const File = require('../models/File');
const User = require('../models/User');
const { deleteFromCloudinary } = require('../config/cloudinary');

/**
 * @desc    Create a new folder
 * @route   POST /api/folders
 * @access  Private
 */
const createFolder = async (req, res, next) => {
  try {
    const { name, parentFolder, color } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Folder name is required.' });
    }

    // Validate parentFolder if provided
    if (parentFolder) {
      const parent = await Folder.findOne({ _id: parentFolder, userId: req.user.id });
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent folder not found.' });
      }
    }

    const folder = await Folder.create({
      name: name.trim(),
      userId: req.user.id,
      parentFolder: parentFolder || null,
      color: color || '#6366f1',
    });

    res.status(201).json({ success: true, message: 'Folder created.', folder });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all folders for the user (optionally by parent)
 * @route   GET /api/folders
 * @access  Private
 */
const getFolders = async (req, res, next) => {
  try {
    const { parentFolder } = req.query;

    const filter = { userId: req.user.id };
    if (parentFolder) {
      filter.parentFolder = parentFolder;
    } else {
      filter.parentFolder = null; // Root-level folders only
    }

    const folders = await Folder.find(filter).sort('-createdAt');
    res.json({ success: true, folders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a folder and all its contents recursively
 * @route   DELETE /api/folders/:id
 * @access  Private
 */
const deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, userId: req.user.id });
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    // Recursive helper to collect all nested folder IDs
    const collectFolderIds = async (folderId) => {
      const subFolders = await Folder.find({ parentFolder: folderId, userId: req.user.id });
      let ids = [folderId];
      for (const sub of subFolders) {
        const nested = await collectFolderIds(sub._id);
        ids = ids.concat(nested);
      }
      return ids;
    };

    const allFolderIds = await collectFolderIds(folder._id);

    // Find and delete all files inside these folders
    const files = await File.find({ folderId: { $in: allFolderIds }, userId: req.user.id });
    let totalFreed = 0;

    for (const file of files) {
      if (file.publicId) {
        await deleteFromCloudinary(file.publicId, file.resourceType);
      }
      totalFreed += file.fileSize;
    }

    await File.deleteMany({ folderId: { $in: allFolderIds }, userId: req.user.id });
    await Folder.deleteMany({ _id: { $in: allFolderIds }, userId: req.user.id });

    // Free up storage for the user
    if (totalFreed > 0) {
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { storageUsed: -totalFreed },
      });
    }

    res.json({ success: true, message: 'Folder and its contents deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Rename a folder
 * @route   PUT /api/folders/:id
 * @access  Private
 */
const renameFolder = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Folder name is required.' });
    }

    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { name: name.trim() },
      { new: true }
    );

    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    res.json({ success: true, folder });
  } catch (error) {
    next(error);
  }
};

module.exports = { createFolder, getFolders, deleteFolder, renameFolder };
