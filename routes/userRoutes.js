const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  deleteUser,
  getUserStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Rutas públicas
router.post('/register', register);
router.post('/login', login);

// Rutas protegidas (requieren autenticación)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, uploadSingle, updateProfile);
router.delete('/profile', protect, deleteUser);
router.get('/stats', protect, getUserStats);

module.exports = router;
