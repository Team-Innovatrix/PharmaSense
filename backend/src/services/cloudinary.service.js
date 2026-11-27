const { randomUUID } = require('node:crypto');
const cloudinary = require('cloudinary').v2;
const { getEnv } = require('../config/env');
const { AppError } = require('../utils/errors');

const CLOUDINARY_CLOUD_NAME = getEnv('CLOUDINARY_CLOUD_NAME');
const CLOUDINARY_API_KEY = getEnv('CLOUDINARY_API_KEY');
const CLOUDINARY_API_SECRET = getEnv('CLOUDINARY_API_SECRET');
const CLOUDINARY_FOLDER = getEnv('CLOUDINARY_FOLDER', 'med-broker/medicines');
const CLOUDINARY_PRESCRIPTION_FOLDER = getEnv('CLOUDINARY_PRESCRIPTION_FOLDER', 'med-broker/prescriptions');

if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET
  });
}

const ensureCloudinaryConfigured = () => {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new AppError('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.', 500);
  }
};

const bufferToDataUri = (buffer, mimeType) => {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
};

const uploadMedicineImage = async (fileBuffer, mimeType, inventoryId) => {
  ensureCloudinaryConfigured();

  try {
    const uploadResult = await cloudinary.uploader.upload(
      bufferToDataUri(fileBuffer, mimeType),
      {
        folder: CLOUDINARY_FOLDER,
        resource_type: 'image',
        public_id: `inventory-${inventoryId}-${randomUUID()}`,
        overwrite: false,
        timeout: 20_000
      }
    );
    return uploadResult.secure_url;
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.http_code === 499) {
      throw new AppError('Image storage did not respond in time. Please try again.', 504);
    }
    if (error?.http_code === 401 || error?.http_code === 403) {
      throw new AppError('Image storage rejected the server credentials. Contact the site administrator.', 502);
    }
    throw new AppError('Image storage could not upload this file. Try a PNG or JPG image.', 502);
  }
};

const uploadPrescriptionImage = async (fileBuffer, mimeType, userId) => {
  ensureCloudinaryConfigured();

  const uploadResult = await cloudinary.uploader.upload(
    bufferToDataUri(fileBuffer, mimeType),
    {
      folder: CLOUDINARY_PRESCRIPTION_FOLDER,
      resource_type: 'image',
      public_id: `prescription-${userId}-${Date.now()}`,
      overwrite: true
    }
  );

  return uploadResult.secure_url;
};

const uploadRawFile = async (fileBuffer, mimeType, options = {}) => {
  ensureCloudinaryConfigured();
  const streamifier = require('streamifier');

  const folder = options.folder || (process.env.CLOUDINARY_RECEIPT_FOLDER || 'med-broker/receipts');
  const publicId = options.publicId || `receipt-${Date.now()}`;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({ resource_type: 'raw', folder, public_id: publicId, overwrite: true }, (error, result) => {
      if (error) return reject(error);
      resolve(result.secure_url);
    });

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

module.exports = {
  uploadMedicineImage,
  uploadPrescriptionImage
  , uploadRawFile
};
