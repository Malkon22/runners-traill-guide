const mongoose = require('mongoose');

const coordenadaSchema = new mongoose.Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
});

const trailSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre de la ruta es obligatorio'],
      trim: true,
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
    },
    coordenadas: { type: [coordenadaSchema], default: [] },
    distancia: {
      type: Number,
      required: [true, 'La distancia es obligatoria'],
      min: [0, 'La distancia no puede ser negativa'],
    },
    dificultad: {
      type: String,
      enum: ['facil', 'moderada', 'dificil', 'experto'],
      required: [true, 'La dificultad es obligatoria'],
    },
    tipoTerreno: {
      type: String,
      enum: ['asfalto', 'tierra', 'montaña', 'mixto'],
      default: 'mixto',
    },
    elevacion: { type: Number, default: 0 },
    tiempoEstimado: { type: Number, default: 0 }, // minutos
    // imagen principal de la ruta (guardada en MongoDB como referencia a GridFS o path)
    imagen: { type: String, default: null },
    // imagen del recorrido / mapa (sube el admin)
    imagenRecorrido: { type: String, default: null },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

trailSchema.virtual('promedioCalificacion', {
  ref: 'Rating',
  localField: '_id',
  foreignField: 'rutaId',
});

module.exports = mongoose.model('Trail', trailSchema);
