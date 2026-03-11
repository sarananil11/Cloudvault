/**
 * File Model
 * Stores metadata for uploaded files, linking to Cloudinary and user/folder
 */

const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileType: {
      type: String,
      required: true, // MIME type e.g. 'image/png'
    },
    fileSize: {
      type: Number,
      required: true, // Size in bytes
    },
    cloudUrl: {
      type: String,
      required: true, // Cloudinary or local URL
    },
    publicId: {
      type: String,
      default: '', // Cloudinary public ID for deletion
    },
    resourceType: {
      type: String,
      enum: ['image', 'video', 'raw'],
      default: 'raw',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null, // null = root level
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries by user and folder
fileSchema.index({ userId: 1, folderId: 1, createdAt: -1 });
fileSchema.index({ userId: 1, originalName: 'text' }); // Text search

module.exports = mongoose.model('File', fileSchema);
