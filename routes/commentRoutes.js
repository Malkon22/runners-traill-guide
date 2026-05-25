const express = require('express');
const router = express.Router();
const {
  createComment,
  getCommentsByTrail,
  deleteComment,
  updateComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Rutas públicas
router.get('/:rutaId', getCommentsByTrail);

// Rutas protegidas
router.post('/:rutaId', protect, uploadSingle, createComment);
router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
