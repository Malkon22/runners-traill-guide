const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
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
    puntuacion: {
      type: Number,
      required: [true, 'La puntuación es obligatoria'],
      min: [1, 'La puntuación mínima es 1'],
      max: [5, 'La puntuación máxima es 5'],
    },
  },
  { timestamps: true }
);

// Un usuario solo puede calificar una ruta una vez
ratingSchema.index({ rutaId: 1, usuarioId: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
