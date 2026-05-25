const Comment = require('../models/comment');
const Trail = require('../models/route');

// @desc    Crear comentario en una ruta
// @route   POST /api/comments/:rutaId
// @access  Private
const createComment = async (req, res) => {
  try {
    const { texto } = req.body;

    if (!texto || texto.trim() === '') {
      return res.status(400).json({ success: false, message: 'El comentario no puede estar vacío.' });
    }

    const trail = await Trail.findById(req.params.rutaId);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const commentData = {
      rutaId: req.params.rutaId,
      usuarioId: req.user._id,
      texto,
    };
    if (req.file) commentData.foto = req.file.filename;

    const comment = await Comment.create(commentData);

    await comment.populate('usuarioId', 'nombre foto');

    res.status(201).json({ success: true, message: 'Comentario publicado.', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Obtener comentarios de una ruta
// @route   GET /api/comments/:rutaId
// @access  Public
const getCommentsByTrail = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.rutaId);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const comments = await Comment.find({ rutaId: req.params.rutaId })
      .populate('usuarioId', 'nombre foto')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, total: comments.length, data: comments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Eliminar comentario
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
    }

    if (comment.usuarioId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar este comentario.' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Comentario eliminado.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Editar comentario
// @route   PUT /api/comments/:id
// @access  Private
const updateComment = async (req, res) => {
  try {
    const { texto } = req.body;

    if (!texto || texto.trim() === '') {
      return res.status(400).json({ success: false, message: 'El texto del comentario es obligatorio.' });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
    }

    if (comment.usuarioId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para editar este comentario.' });
    }

    comment.texto = texto;
    await comment.save();
    await comment.populate('usuarioId', 'nombre foto');

    res.status(200).json({ success: true, message: 'Comentario actualizado.', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { createComment, getCommentsByTrail, deleteComment, updateComment };
