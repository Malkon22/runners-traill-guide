const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es obligatorio'],
    },
    rutaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trail',
      required: [true, 'La ruta es obligatoria'],
    },
  },
  { timestamps: true }
);

// Un usuario no puede guardar la misma ruta dos veces
favoriteSchema.index({ usuarioId: 1, rutaId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
