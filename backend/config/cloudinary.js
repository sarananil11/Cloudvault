/**
 * Cloudinary configuration
 * Handles cloud-based file storage and retrieval
 */

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary with credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Cloudinary storage engine for Multer
 * Files are organized in folders by user ID
 */
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // Remove extension from filename for public_id to avoid double extensions (e.g. .pdf.pdf)
    const baseName = file.originalname.split('.').slice(0, -1).join('.') || file.originalname;
    const cleanName = baseName.replace(/\s+/g, '_');

    return {
      folder: `cloudvault/${req.user.id}`,
      resource_type: 'auto', // Let Cloudinary detect the type
      public_id: `${Date.now()}-${cleanName}`,
    };
  },
});

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - The Cloudinary public ID of the file
 * @param {string} resourceType - 'image' | 'video' | 'raw'
 */
const deleteFromCloudinary = async (publicId, resourceType = 'raw') => {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

module.exports = { cloudinary, storage, deleteFromCloudinary };
