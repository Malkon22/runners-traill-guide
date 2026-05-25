const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');
const {
  adminCreateTrail,
  adminUpdateTrail,
  adminDeleteTrail,
  adminGetAllTrails,
  adminGetUsers,
  adminGetStats,
} = require('../controllers/adminController');

// ─── Multer config ─────────────────────────────────────────────────────────
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, webp, gif)'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

const uploadFields = upload.fields([
  { name: 'imagen', maxCount: 1 },
  { name: 'imagenRecorrido', maxCount: 1 },
]);

// ─── Rutas ─────────────────────────────────────────────────────────────────
router.use(protect, adminOnly); // todas requieren auth + admin

router.get('/stats', adminGetStats);
router.get('/routes', adminGetAllTrails);
router.post('/routes', uploadFields, adminCreateTrail);
router.put('/routes/:id', uploadFields, adminUpdateTrail);
router.delete('/routes/:id', adminDeleteTrail);
router.get('/users', adminGetUsers);

module.exports = router;
