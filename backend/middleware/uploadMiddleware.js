const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname || '')}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 1, fields: 20, fieldSize: 64 * 1024 },
  fileFilter: (req, file, cb) => {
    const isAudio = req.path.endsWith('/audio');
    const allowed = isAudio
      ? /^audio\/(mpeg|wav|x-wav|ogg|aac|mp4|x-m4a|webm)$/.test(file.mimetype)
      : /^image\/(jpeg|png|webp|avif)$/.test(file.mimetype);
    if (allowed) return cb(null, true);
    cb(new Error(isAudio ? 'Unsupported audio type' : 'Only JPEG, PNG, WebP, and AVIF images are allowed'));
  },
});

module.exports = upload;
