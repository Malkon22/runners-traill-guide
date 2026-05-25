const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    rutaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trail',
      required: [true, 'La ruta es obligatoria'],
    },
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es obligatorio'],
    },
    texto: {
      type: String,
      required: [true, 'El comentario no puede estar vacío'],
      maxlength: [500, 'El comentario no puede superar 500 caracteres'],
      trim: true,
    },
    foto: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', commentSchema);
