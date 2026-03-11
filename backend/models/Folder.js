/**
 * Folder Model
 * Supports nested folder structure via parentFolder reference
 */

const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Folder name is required'],
      trim: true,
      maxlength: [100, 'Folder name cannot exceed 100 characters'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    parentFolder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null, // null = root level folder
    },
    color: {
      type: String,
      default: '#6366f1', // Default accent color
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster user-scoped folder queries
folderSchema.index({ userId: 1, parentFolder: 1, createdAt: -1 });

module.exports = mongoose.model('Folder', folderSchema);
