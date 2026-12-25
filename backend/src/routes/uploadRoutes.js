const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Chỉ hỗ trợ tải lên tệp hình ảnh.'));
    }
    cb(null, true);
  },
});

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'student_social', resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn hình ảnh để tải lên.' });
    }

    if (isCloudinaryConfigured()) {
      const url = await uploadToCloudinary(req.file.buffer);
      return res.status(201).json({ url, provider: 'cloudinary' });
    }

    const ext = path.extname(req.file.originalname || '') || '.jpg';
    const filename = `img_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`;
    const filepath = path.join(uploadsDir, filename);
    fs.writeFileSync(filepath, req.file.buffer);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const url = `${baseUrl}/uploads/${filename}`;
    return res.status(201).json({ url, provider: 'local' });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ message: err.message || 'Tải ảnh thất bại.' });
  }
});

module.exports = router;
